from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..models import Location
from ..schemas import AreaOut
from ..security import DB

router = APIRouter(prefix="/api", tags=["areas"])


def area_out(a: Location) -> AreaOut:
    return AreaOut(
        name=a.name, latitude=a.latitude, longitude=a.longitude, rate_per_sq_yd=a.rate_per_sq_yd, rent_per_month=a.rent_per_month,
        growth_pct=a.growth_pct, note=a.note, scores={s.factor: s.value for s in a.scores}, is_sample=a.is_sample,
    )


@router.get("/areas", response_model=list[AreaOut])
async def list_areas(db: DB):
    return [area_out(a) for a in (await db.execute(select(Location).order_by(Location.name))).scalars()]


@router.get("/areas/{name}", response_model=AreaOut)
async def get_area(name: str, db: DB):
    a = (await db.execute(select(Location).where(Location.name == name))).scalar_one_or_none()
    if not a:
        raise HTTPException(404, "Unknown area.")
    return area_out(a)
