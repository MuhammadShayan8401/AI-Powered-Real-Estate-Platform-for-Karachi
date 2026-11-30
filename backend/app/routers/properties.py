import math
import re
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import and_, func, or_, select

from .. import storage
from ..models import Location, Property, PropertyImage, utcnow
from ..schemas import PropertyIn, PropertyOut, PropertyPage, Unit
from ..refs import PID
from ..security import DB, CurrentUser, OptionalUser
from ..serializers import property_out
from ..units import SQFT_PER_UNIT, to_sqft

router = APIRouter(prefix="/api/properties", tags=["properties"])
EDITABLE = {"Draft", "Pending Approval", "Rejected", "Approved"}
SORTS = {"newest", "price_asc", "price_desc", "size_desc", "distance"}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 6371.0 * 2 * math.asin(math.sqrt(a))


def _like(word: str):
    return "%" + re.sub(r"([\\%_])", r"\\\1", word) + "%"


async def _area(db, name: str) -> Location:
    loc = (await db.execute(select(Location).where(Location.name == name))).scalar_one_or_none()
    if not loc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, f"Unknown area '{name}'. Use GET /api/areas for valid names.")
    return loc


def _jitter(loc: Location, seed: str) -> tuple[float, float]:
    """No map picker yet: pin listings near the area centre, spread deterministically (about 600 m) so pins do not stack."""
    h = sum(ord(c) * (i + 7) for i, c in enumerate(seed))
    return loc.latitude + ((h % 1000) / 1000 - 0.5) * 0.011, loc.longitude + (((h // 1000) % 1000) / 1000 - 0.5) * 0.011


def _apply(p: Property, body: PropertyIn, loc: Location, keep_pin: bool = False) -> None:
    p.title, p.description, p.mode, p.type = body.title.strip(), body.description.strip(), body.mode, body.type
    p.location_id, p.address, p.landmark = loc.id, body.address.strip(), body.landmark.strip()
    p.price, p.size, p.unit, p.size_sqft = body.price, body.size, body.unit, to_sqft(body.size, body.unit)
    plot = body.type == "Plot"
    p.beds, p.baths = (0, 0) if plot else (body.beds, body.baths)
    p.parking, p.furnished = body.parking, "Not applicable" if plot else body.furnished
    p.seller_name, p.seller_phone, p.seller_email = body.seller.name.strip(), body.seller.phone.strip(), body.seller.email.strip()
    if body.latitude is not None and body.longitude is not None:
        p.latitude, p.longitude = body.latitude, body.longitude
    elif not keep_pin:
        p.latitude, p.longitude = _jitter(loc, f"{body.title}{body.address}")
    p.images = [PropertyImage(url=u, position=i) for i, u in enumerate(storage.persist(body.images))]


async def _cleanup(db, urls: list[str]) -> None:
    """After a commit: delete stored files that no listing references any more (reference-checked, so a file can never be removed from under another listing)."""
    for url in set(urls):
        if url.startswith(storage.URL_PREFIX) and not (await db.execute(select(func.count()).select_from(PropertyImage).where(PropertyImage.url == url))).scalar_one():
            storage.delete_image(url)


def _visible(p: Property, user) -> bool:
    return p.status == "Approved" or (user is not None and (user.role == "Admin" or user.id == p.owner_id))


@router.get("", response_model=PropertyPage)
async def search_properties(
    db: DB,
    q: Annotated[str | None, Query(max_length=200, description="Keywords matched against title, description, address, landmark, area")] = None,
    area: Annotated[list[str] | None, Query(description="One or more area names")] = None,
    type: Annotated[Literal["House", "Apartment", "Plot"] | None, Query()] = None,
    mode: Annotated[Literal["Buy", "Rent"] | None, Query()] = None,
    min_price: Annotated[float | None, Query(ge=0)] = None,
    max_price: Annotated[float | None, Query(ge=0)] = None,
    min_beds: Annotated[int | None, Query(ge=0, le=30)] = None,
    min_baths: Annotated[int | None, Query(ge=0, le=30)] = None,
    min_size: Annotated[float | None, Query(ge=0)] = None,
    max_size: Annotated[float | None, Query(ge=0)] = None,
    size_unit: Annotated[Unit, Query()] = "sq ft",
    parking: bool | None = None,
    furnished: Annotated[Literal["Furnished", "Unfurnished"] | None, Query()] = None,
    lat: Annotated[float | None, Query(ge=-90, le=90)] = None,
    lng: Annotated[float | None, Query(ge=-180, le=180)] = None,
    radius_km: Annotated[float | None, Query(gt=0, le=50)] = None,
    sort: Annotated[Literal["newest", "price_asc", "price_desc", "size_desc", "distance"], Query()] = "newest",
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
):
    """Public dynamic multi-parametric search. Only Approved listings are ever returned here."""
    if (lat is None) != (lng is None) or (radius_km is not None and lat is None):
        raise HTTPException(422, "Provide lat and lng together (radius_km needs both).")
    conds = [Property.status == "Approved"]
    stmt = select(Property).join(Location, Property.location_id == Location.id)
    for w in (q or "").split():
        pat = _like(w)
        conds.append(or_(*[c.ilike(pat, escape="\\") for c in (Property.title, Property.description, Property.address, Property.landmark, Location.name)]))
    if area:
        conds.append(Location.name.in_(area))
    if type:
        conds.append(Property.type == type)
    if mode:
        conds.append(Property.mode == mode)
    if min_price is not None:
        conds.append(Property.price >= min_price)
    if max_price is not None:
        conds.append(Property.price <= max_price)
    if min_beds:
        conds.append(Property.beds >= min_beds)
    if min_baths:
        conds.append(Property.baths >= min_baths)
    if min_size is not None:
        conds.append(Property.size_sqft >= min_size * SQFT_PER_UNIT[size_unit])
    if max_size is not None:
        conds.append(Property.size_sqft <= max_size * SQFT_PER_UNIT[size_unit])
    if parking is not None:
        conds.append(Property.parking == parking)
    if furnished:
        conds.append(Property.furnished == furnished)

    geo = lat is not None and lng is not None
    if geo and radius_km:
        dlat = radius_km / 111.0
        dlng = radius_km / (111.0 * max(math.cos(math.radians(lat)), 0.01))
        conds.append(and_(Property.latitude.between(lat - dlat, lat + dlat), Property.longitude.between(lng - dlng, lng + dlng)))
    stmt = stmt.where(*conds)

    order = {"price_asc": [Property.price.asc()], "price_desc": [Property.price.desc()], "size_desc": [Property.size_sqft.desc()]}.get(
        sort, [Property.created_at.desc(), Property.id.desc()]
    )
    if geo and (radius_km or sort == "distance"):
        # Exact radius / distance ordering is done in Python on the (bounded) bounding-box result.
        rows = list((await db.execute(stmt.order_by(*order))).scalars().unique())
        dist = {p.id: haversine_km(lat, lng, p.latitude, p.longitude) for p in rows}
        if radius_km:
            rows = [p for p in rows if dist[p.id] <= radius_km]
        if sort == "distance":
            rows.sort(key=lambda p: dist[p.id])
        total = len(rows)
        rows = rows[(page - 1) * page_size : page * page_size]
    else:
        total = (await db.execute(select(func.count()).select_from(stmt.order_by(None).subquery()))).scalar_one()
        rows = list((await db.execute(stmt.order_by(*order).limit(page_size).offset((page - 1) * page_size))).scalars().unique())
    return PropertyPage(items=[property_out(p, full=False) for p in rows], total=total, page=page, page_size=page_size)


@router.get("/mine", response_model=list[PropertyOut])
async def my_properties(user: CurrentUser, db: DB):
    rows = (await db.execute(select(Property).where(Property.owner_id == user.id).order_by(Property.updated_at.desc()))).scalars().unique()
    return [property_out(p) for p in rows]


@router.get("/{ref}", response_model=PropertyOut)
async def get_property(property_id: PID, user: OptionalUser, db: DB):
    p = await db.get(Property, property_id)
    if not p or not _visible(p, user):
        raise HTTPException(404, "Listing not found or not available.")  # 404 (not 403) so hidden listings are not revealed
    return property_out(p)


@router.post("", response_model=PropertyOut, status_code=201)
async def create_property(body: PropertyIn, user: CurrentUser, db: DB):
    loc = await _area(db, body.area)
    p = Property(owner_id=user.id, latitude=0.0, longitude=0.0, size_sqft=0.0)
    _apply(p, body, loc)
    p.status = "Pending Approval" if body.submit else "Draft"
    p.submitted_at = utcnow() if body.submit else None
    db.add(p)
    await db.commit()
    await db.refresh(p, ["owner", "location", "images"])
    return property_out(p)


async def _owned(db, property_id: int, user) -> Property:
    p = await db.get(Property, property_id)
    if not p or p.owner_id != user.id:
        raise HTTPException(404, "Listing not found. You can only manage your own listings.")
    return p


@router.put("/{ref}", response_model=PropertyOut)
async def update_property(property_id: PID, body: PropertyIn, user: CurrentUser, db: DB):
    p = await _owned(db, property_id, user)
    if p.status not in EDITABLE:
        raise HTTPException(409, "This listing can no longer be edited.")
    old_status, old_loc, old_urls = p.status, p.location_id, [i.url for i in p.images]
    loc = await _area(db, body.area)
    _apply(p, body, loc, keep_pin=old_loc == loc.id)  # keep the existing pin unless the area changed
    # Editing an approved or rejected listing sends it back for review; a draft stays a draft unless submitted.
    p.status = "Pending Approval" if (body.submit or old_status != "Draft") else "Draft"
    p.submitted_at = utcnow() if p.status == "Pending Approval" else p.submitted_at
    p.rejection_reason, p.moderated_at = None, None
    await db.commit()
    await _cleanup(db, old_urls)
    await db.refresh(p, ["owner", "location", "images"])
    return property_out(p)


@router.post("/{ref}/close", response_model=PropertyOut)
async def mark_closed(property_id: PID, user: CurrentUser, db: DB):
    p = await _owned(db, property_id, user)
    if p.status != "Approved":
        raise HTTPException(409, "Only approved listings can be marked as sold or rented.")
    p.status = "Sold" if p.mode == "Buy" else "Rented"
    await db.commit()
    await db.refresh(p, ["owner", "location", "images"])
    return property_out(p)


@router.delete("/{ref}", status_code=204)
async def delete_property(property_id: PID, user: CurrentUser, db: DB):
    p = await db.get(Property, property_id)
    if not p or (p.owner_id != user.id and user.role != "Admin"):
        raise HTTPException(404, "Listing not found. You can only manage your own listings.")
    urls = [i.url for i in p.images]
    await db.delete(p)
    await db.commit()
    await _cleanup(db, urls)
