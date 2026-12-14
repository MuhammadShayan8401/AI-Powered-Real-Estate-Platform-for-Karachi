"""Access JWT (short-lived) + rotating opaque refresh tokens with reuse detection."""
import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from .config import get_settings
from .models import RefreshToken, User
from .schemas import TokenOut, UserOut
from .security import create_access_token

GRACE = timedelta(seconds=10)  # two tabs refreshing at the same moment must not look like token theft
EXPIRED = HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired. Please log in again.")


def _hash(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)  # SQLite returns naive datetimes


async def issue(db: AsyncSession, user: User) -> TokenOut:
    s, now = get_settings(), datetime.now(timezone.utc)
    ttl = timedelta(hours=s.admin_refresh_hours) if user.role == "Admin" else timedelta(days=s.refresh_days)
    raw = secrets.token_urlsafe(48)
    db.add(RefreshToken(user_id=user.id, token_hash=_hash(raw), expires_at=now + ttl))
    await db.commit()
    return TokenOut(access_token=create_access_token(user), refresh_token=raw, user=UserOut.model_validate(user))


async def rotate(db: AsyncSession, raw: str) -> TokenOut:
    now = datetime.now(timezone.utc)
    row = (await db.execute(select(RefreshToken).where(RefreshToken.token_hash == _hash(raw)))).scalar_one_or_none()
    if row is None:
        raise EXPIRED
    if row.revoked_at is not None:
        if now - _aware(row.revoked_at) > GRACE:
            # A rotated-out token came back: assume it was stolen and end every session of this user.
            await db.execute(update(RefreshToken).where(RefreshToken.user_id == row.user_id, RefreshToken.revoked_at.is_(None)).values(revoked_at=now))
            await db.commit()
        raise EXPIRED
    user = await db.get(User, row.user_id)
    if _aware(row.expires_at) < now or user is None or not user.is_active:
        raise EXPIRED
    row.revoked_at = now
    return await issue(db, user)  # commits the revocation together with the new token


async def revoke(db: AsyncSession, raw: str) -> None:
    row = (await db.execute(select(RefreshToken).where(RefreshToken.token_hash == _hash(raw)))).scalar_one_or_none()
    if row and row.revoked_at is None:
        row.revoked_at = datetime.now(timezone.utc)
        await db.commit()
