from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..models import Favorite, Property
from ..refs import PID, make_ref
from ..schemas import PropertyOut
from ..security import DB, CurrentUser
from ..serializers import property_out

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("", response_model=list[PropertyOut])
async def list_favorites(user: CurrentUser, db: DB):
    """Saved listings that are still public (a favourite whose listing was withdrawn simply stops showing)."""
    stmt = (
        select(Property).join(Favorite, Favorite.property_id == Property.id)
        .where(Favorite.user_id == user.id, Property.status == "Approved").order_by(Favorite.created_at.desc())
    )
    return [property_out(p, full=False) for p in (await db.execute(stmt)).scalars().unique()]


@router.get("/ids", response_model=list[int | str])
async def favorite_ids(user: CurrentUser, db: DB):
    """Contract ids (number for samples, "u-<n>" for seller listings), matching Property.id in the frontend."""
    stmt = select(Property).join(Favorite, Favorite.property_id == Property.id).where(Favorite.user_id == user.id).order_by(Favorite.created_at)
    return [make_ref(p) for p in (await db.execute(stmt)).scalars().unique()]


@router.put("/{ref}", status_code=204)
async def add_favorite(property_id: PID, user: CurrentUser, db: DB):
    p = await db.get(Property, property_id)
    if not p or p.status != "Approved":
        raise HTTPException(404, "Listing not found or not available.")
    exists = (await db.execute(select(Favorite.id).where(Favorite.user_id == user.id, Favorite.property_id == property_id))).first()
    if not exists:  # idempotent
        db.add(Favorite(user_id=user.id, property_id=property_id))
        await db.commit()


@router.delete("/{ref}", status_code=204)
async def remove_favorite(property_id: PID, user: CurrentUser, db: DB):
    fav = (await db.execute(select(Favorite).where(Favorite.user_id == user.id, Favorite.property_id == property_id))).scalar_one_or_none()
    if fav:
        await db.delete(fav)
        await db.commit()
