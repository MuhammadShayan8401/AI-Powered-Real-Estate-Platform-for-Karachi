import os

os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL", "sqlite+aiosqlite:///./test.db")
os.environ["SEED_DEMO_DATA"] = "true"
os.environ["DB_NULL_POOL"] = "true"
os.environ["UPLOAD_DIR"] = "./test_uploads"

import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.ratelimit import limiter
from app.seed import seed


@pytest_asyncio.fixture(autouse=True)
async def fresh_db():
    limiter.reset()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    async with SessionLocal() as db:
        await seed(db)
    yield


@pytest_asyncio.fixture
async def client():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


async def _login(client, path, email, password):
    r = await client.post(path, json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['accessToken']}"}


@pytest_asyncio.fixture
async def admin(client):
    return await _login(client, "/api/auth/admin/login", "admin@aashiana.demo", "Admin@123")


@pytest_asyncio.fixture
async def seller(client):
    return await _login(client, "/api/auth/login", "seller@aashiana.demo", "Seller@123")


@pytest_asyncio.fixture
async def alice(client):
    r = await client.post("/api/auth/register", json={"name": "Alice Khan", "email": "alice@example.com", "password": "password123"})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['accessToken']}"}


import base64


def img(tag: str = "a") -> str:
    """A tiny but header-valid JPEG data URI (distinct bytes per tag)."""
    return "data:image/jpeg;base64," + base64.b64encode(b"\xff\xd8\xff\xe0" + tag.encode() * 8 + b"\xff\xd9").decode()


def listing(**over):
    base = {
        "title": "Test 3-bed apartment", "description": "A bright apartment close to schools and shops.", "mode": "Buy", "type": "Apartment",
        "area": "Gulshan-e-Iqbal", "address": "Block 5", "landmark": "Near park", "price": 25000000, "size": 1500, "unit": "sq ft",
        "beds": 3, "baths": 2, "parking": True, "furnished": "Unfurnished", "images": [img("a")],
        "seller": {"name": "Alice", "phone": "03001234567", "email": "alice@example.com"}, "submit": True,
    }
    base.update(over)
    return base
