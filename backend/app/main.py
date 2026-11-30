from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .database import Base, SessionLocal, engine
from . import storage
from .routers import admin, areas, auth, development, favorites, geo, history, properties, uploads
from .seed import seed

settings = get_settings()
DEFAULT_SECRET = "dev-only-secret-change-me"


@asynccontextmanager
async def lifespan(_: FastAPI):
    if settings.environment == "production" and settings.jwt_secret == DEFAULT_SECRET:
        raise RuntimeError("Set a strong JWT_SECRET before running in production.")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)  # DDL is also provided as db/schema.sql
    async with SessionLocal() as db:
        await seed(db)
    yield
    await engine.dispose()


app = FastAPI(
    title="Aashiana API", version="1.0.0", lifespan=lifespan,
    description="Phase 1 backend: JWT auth, property CRUD, dynamic search, favourites, admin moderation, OpenStreetMap nearby facilities.",
)
app.add_middleware(
    CORSMiddleware, allow_origins=settings.cors_list, allow_origin_regex=r"https://.*\.vercel\.app" if settings.environment != "production" else None,
    allow_credentials=False, allow_methods=["*"], allow_headers=["*"],
)
for r in (auth.router, areas.router, properties.router, favorites.router, admin.router, geo.router, uploads.router, history.router, development.router, development.admin_router):
    app.include_router(r)


app.mount("/uploads", StaticFiles(directory=storage.upload_dir()), name="uploads")


@app.get("/health", tags=["meta"])
async def health():
    return {"status": "ok", "version": app.version}
