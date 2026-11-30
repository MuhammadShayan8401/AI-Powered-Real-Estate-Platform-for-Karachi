from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool

from .config import get_settings

settings = get_settings()
_url = settings.async_database_url
_kwargs: dict = {"pool_pre_ping": True}
if settings.db_null_pool:
    _kwargs["poolclass"] = NullPool
elif not _url.startswith("sqlite"):
    # Connection pool handler (blueprint Sprint 1): bounded pool, recycled connections.
    _kwargs.update(pool_size=10, max_overflow=10, pool_recycle=1800)

engine = create_async_engine(_url, **_kwargs)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session
