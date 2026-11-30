from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func, select

from ..models import Favorite, Property, User, utcnow
from ..refs import PID
from ..schemas import AdminUserPatch, PropertyOut, RejectIn, StatsOut, UserOut
from ..security import DB, AdminUser
from ..serializers import property_out

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=StatsOut)
async def stats(_: AdminUser, db: DB):
    async def count(*where):
        return (await db.execute(select(func.count()).select_from(Property).where(*where))).scalar_one()
    return StatsOut(
        users=(await db.execute(select(func.count()).select_from(User))).scalar_one(),
        properties=await count(), sample_properties=await count(Property.is_sample.is_(True)),
        seller_properties=await count(Property.is_sample.is_(False)),
        pending=await count(Property.status == "Pending Approval"), approved=await count(Property.status == "Approved"),
        rejected=await count(Property.status == "Rejected"),
        favorites=(await db.execute(select(func.count()).select_from(Favorite))).scalar_one(),
    )


@router.get("/properties", response_model=list[PropertyOut])
async def all_properties(
    _: AdminUser, db: DB, status: Literal["Draft", "Pending Approval", "Approved", "Rejected", "Sold", "Rented"] | None = None,
    sellers_only: bool = Query(default=False, description="Hide the seeded sample listings"),
):
    stmt = select(Property).order_by(Property.updated_at.desc())
    if status:
        stmt = stmt.where(Property.status == status)
    if sellers_only:
        stmt = stmt.where(Property.is_sample.is_(False))
    return [property_out(p) for p in (await db.execute(stmt)).scalars().unique()]


@router.post("/properties/{ref}/approve", response_model=PropertyOut)
async def approve(property_id: PID, _: AdminUser, db: DB):
    p = await db.get(Property, property_id)
    if not p:
        raise HTTPException(404, "Listing not found.")
    if p.status != "Pending Approval":
        raise HTTPException(409, "Only listings pending approval can be moderated.")
    p.status, p.moderated_at, p.rejection_reason = "Approved", utcnow(), None
    await db.commit()
    return property_out(p)


@router.post("/properties/{ref}/reject", response_model=PropertyOut)
async def reject(property_id: PID, body: RejectIn, _: AdminUser, db: DB):
    p = await db.get(Property, property_id)
    if not p:
        raise HTTPException(404, "Listing not found.")
    if p.status != "Pending Approval":
        raise HTTPException(409, "Only listings pending approval can be moderated.")
    p.status, p.moderated_at, p.rejection_reason = "Rejected", utcnow(), body.reason.strip()
    await db.commit()
    return property_out(p)


@router.get("/users", response_model=list[UserOut])
async def users(_: AdminUser, db: DB):
    return (await db.execute(select(User).order_by(User.created_at.desc()))).scalars().all()


@router.patch("/users/{user_id}", response_model=UserOut)
async def patch_user(user_id: int, body: AdminUserPatch, admin: AdminUser, db: DB):
    u = await db.get(User, user_id)
    if not u:
        raise HTTPException(404, "User not found.")
    if u.id == admin.id and (body.is_active is False or body.role == "User"):
        raise HTTPException(409, "You cannot disable or demote your own account.")
    if body.is_active is not None:
        u.is_active = body.is_active
    if body.role is not None:
        u.role = body.role
    await db.commit()
    return u
