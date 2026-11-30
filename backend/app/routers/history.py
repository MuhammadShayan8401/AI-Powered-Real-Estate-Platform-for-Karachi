from fastapi import APIRouter
from sqlalchemy import delete, select

from ..models import PriceCheck
from ..schemas import HistoryIn, HistoryOut
from ..security import DB, CurrentUser

router = APIRouter(prefix="/api/history", tags=["history"])
KEEP = 50  # per user


def _out(r: PriceCheck) -> HistoryOut:
    return HistoryOut(id=str(r.id), kind=r.kind, summary=r.summary, result=r.result, at=r.created_at)  # type: ignore[arg-type]


@router.get("", response_model=list[HistoryOut])
async def list_history(user: CurrentUser, db: DB):
    rows = (await db.execute(select(PriceCheck).where(PriceCheck.user_id == user.id).order_by(PriceCheck.created_at.desc(), PriceCheck.id.desc()).limit(KEEP))).scalars()
    return [_out(r) for r in rows]


@router.post("", response_model=HistoryOut, status_code=201)
async def add_history(body: HistoryIn, user: CurrentUser, db: DB):
    row = PriceCheck(user_id=user.id, kind=body.kind, summary=body.summary, result=body.result)
    db.add(row)
    await db.flush()
    keep = list((await db.execute(select(PriceCheck.id).where(PriceCheck.user_id == user.id).order_by(PriceCheck.created_at.desc(), PriceCheck.id.desc()).limit(KEEP))).scalars())
    await db.execute(delete(PriceCheck).where(PriceCheck.user_id == user.id, PriceCheck.id.not_in(keep)))
    await db.commit()
    return _out(row)


@router.delete("", status_code=204)
async def clear_history(user: CurrentUser, db: DB):
    await db.execute(delete(PriceCheck).where(PriceCheck.user_id == user.id))
    await db.commit()
