"""Future-development projects. The table starts EMPTY on purpose: nothing is invented, and only items with a public source
that an admin has marked verified are ever returned to the public."""
from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..models import DevelopmentItem, Location, utcnow
from ..schemas import DevelopmentIn, DevelopmentOut
from ..security import DB, AdminUser

router = APIRouter(prefix="/api/development", tags=["development"])
admin_router = APIRouter(prefix="/api/admin/development", tags=["admin"])


def _out(d: DevelopmentItem) -> DevelopmentOut:
    return DevelopmentOut(id=d.id, area=d.area.name, title=d.title, description=d.description, source_url=d.source_url, verified_at=d.verified_at)


@router.get("", response_model=list[DevelopmentOut])
async def public_items(db: DB, area: str | None = None):
    stmt = select(DevelopmentItem).join(Location, DevelopmentItem.area_id == Location.id).where(DevelopmentItem.verified_at.is_not(None)).order_by(DevelopmentItem.id)
    if area:
        stmt = stmt.where(Location.name == area)
    return [_out(d) for d in (await db.execute(stmt)).scalars().unique()]


@admin_router.get("", response_model=list[DevelopmentOut])
async def all_items(_: AdminUser, db: DB):
    return [_out(d) for d in (await db.execute(select(DevelopmentItem).order_by(DevelopmentItem.id))).scalars().unique()]


@admin_router.post("", response_model=DevelopmentOut, status_code=201)
async def create_item(body: DevelopmentIn, _: AdminUser, db: DB):
    loc = (await db.execute(select(Location).where(Location.name == body.area))).scalar_one_or_none()
    if not loc:
        raise HTTPException(422, f"Unknown area '{body.area}'.")
    d = DevelopmentItem(area_id=loc.id, title=body.title.strip(), description=body.description.strip(), source_url=body.source_url, verified_at=utcnow() if body.verified else None)
    db.add(d)
    await db.commit()
    await db.refresh(d, ["area"])
    return _out(d)


@admin_router.patch("/{item_id}", response_model=DevelopmentOut)
async def set_verified(item_id: int, verified: bool, _: AdminUser, db: DB):
    d = await db.get(DevelopmentItem, item_id)
    if not d:
        raise HTTPException(404, "Item not found.")
    d.verified_at = utcnow() if verified else None
    await db.commit()
    return _out(d)


@admin_router.delete("/{item_id}", status_code=204)
async def delete_item(item_id: int, _: AdminUser, db: DB):
    d = await db.get(DevelopmentItem, item_id)
    if d:
        await db.delete(d)
        await db.commit()
