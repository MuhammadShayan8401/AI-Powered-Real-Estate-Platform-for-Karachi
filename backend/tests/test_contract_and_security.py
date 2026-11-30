from datetime import datetime, timedelta, timezone

import jwt
from sqlalchemy import select, update

from app.config import get_settings
from app.database import SessionLocal
from app.models import RefreshToken, User
from tests.conftest import listing


async def login(client, email="seller@aashiana.demo", password="Seller@123", path="/api/auth/login"):
    r = await client.post(path, json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()


def bearer(tok):
    return {"Authorization": f"Bearer {tok}"}


# ---------- contract: ids and roles ----------
async def test_ids_follow_the_handoff_contract(client, alice, admin):
    sample = (await client.get("/api/properties", params={"area": "DHA"})).json()["items"][0]
    assert sample["id"] == 1 and isinstance(sample["id"], int)
    mine = (await client.post("/api/properties", headers=alice, json=listing())).json()
    assert isinstance(mine["id"], str) and mine["id"].startswith("u-")
    n = mine["id"][2:]
    assert (await client.get(f"/api/properties/{mine['id']}", headers=alice)).json()["id"] == mine["id"]
    assert (await client.get(f"/api/properties/{n}", headers=alice)).status_code == 200  # bare number also resolves
    assert (await client.get("/api/properties/abc")).status_code == 404
    await client.post(f"/api/admin/properties/{mine['id']}/approve", headers=admin)
    await client.put(f"/api/favorites/{mine['id']}", headers=alice)
    await client.put("/api/favorites/1", headers=alice)
    ids = (await client.get("/api/favorites/ids", headers=alice)).json()
    assert 1 in ids and mine["id"] in ids
    assert {p["id"] for p in (await client.get("/api/favorites", headers=alice)).json()} == {1, mine["id"]}
    assert (await client.delete(f"/api/favorites/{mine['id']}", headers=alice)).status_code == 204


async def test_roles_are_user_and_admin(client, alice, admin):
    me = (await client.get("/api/auth/me", headers=alice)).json()
    assert me["role"] == "User"
    assert (await client.get("/api/auth/me", headers=admin)).json()["role"] == "Admin"
    uid = me["id"]
    assert (await client.patch(f"/api/admin/users/{uid}", headers=admin, json={"role": "Admin"})).json()["role"] == "Admin"
    assert (await client.patch(f"/api/admin/users/{uid}", headers=admin, json={"role": "admin"})).status_code == 422


# ---------- refresh tokens ----------
async def test_refresh_rotation_and_reuse_detection(client):
    first = await login(client)
    assert first["refreshToken"] and first["accessToken"]
    second = (await client.post("/api/auth/refresh", json={"refreshToken": first["refreshToken"]})).json()
    assert second["refreshToken"] != first["refreshToken"]
    assert (await client.get("/api/auth/me", headers=bearer(second["accessToken"]))).status_code == 200
    # the old token is dead
    assert (await client.post("/api/auth/refresh", json={"refreshToken": first["refreshToken"]})).status_code == 401
    # replay of a rotated-out token AFTER the grace window = theft: every session of that user is revoked
    async with SessionLocal() as db:
        await db.execute(update(RefreshToken).where(RefreshToken.revoked_at.is_not(None)).values(revoked_at=datetime.now(timezone.utc) - timedelta(minutes=5)))
        await db.commit()
    assert (await client.post("/api/auth/refresh", json={"refreshToken": first["refreshToken"]})).status_code == 401
    assert (await client.post("/api/auth/refresh", json={"refreshToken": second["refreshToken"]})).status_code == 401


async def test_refresh_double_submit_inside_grace_does_not_revoke_everything(client):
    first = await login(client)
    new = (await client.post("/api/auth/refresh", json={"refreshToken": first["refreshToken"]})).json()
    assert (await client.post("/api/auth/refresh", json={"refreshToken": first["refreshToken"]})).status_code == 401  # lost the race
    assert (await client.post("/api/auth/refresh", json={"refreshToken": new["refreshToken"]})).status_code == 200  # winner keeps working


async def test_logout_revokes_refresh_token(client):
    t = await login(client)
    assert (await client.post("/api/auth/logout", json={"refreshToken": t["refreshToken"]})).status_code == 204
    assert (await client.post("/api/auth/refresh", json={"refreshToken": t["refreshToken"]})).status_code == 401
    assert (await client.post("/api/auth/logout", json={"refreshToken": t["refreshToken"]})).status_code == 204  # idempotent


async def test_expired_access_token_and_disabled_user(client, admin):
    s = get_settings()
    t = await login(client)
    expired = jwt.encode({"sub": str(t["user"]["id"]), "role": "User", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)}, s.jwt_secret, algorithm=s.jwt_algorithm)
    assert (await client.get("/api/auth/me", headers=bearer(expired))).status_code == 401
    await client.patch(f"/api/admin/users/{t['user']['id']}", headers=admin, json={"isActive": False})
    assert (await client.post("/api/auth/refresh", json={"refreshToken": t["refreshToken"]})).status_code == 401


async def test_admin_refresh_token_lives_hours_not_days(client):
    await login(client, "admin@aashiana.demo", "Admin@123", "/api/auth/admin/login")
    await login(client)
    async with SessionLocal() as db:
        rows = (await db.execute(select(RefreshToken, User.role).join(User, User.id == RefreshToken.user_id))).all()
    life = {role: (rt.expires_at.replace(tzinfo=timezone.utc) - rt.created_at.replace(tzinfo=timezone.utc)) for rt, role in rows}
    assert life["Admin"] <= timedelta(hours=8, minutes=1) and life["User"] >= timedelta(days=6)


async def test_refresh_token_is_stored_hashed(client):
    t = await login(client)
    async with SessionLocal() as db:
        hashes = [h for (h,) in (await db.execute(select(RefreshToken.token_hash))).all()]
    assert t["refreshToken"] not in hashes and all(len(h) == 64 for h in hashes)


# ---------- rate limiting ----------
async def test_login_lockout_after_repeated_failures(client):
    bad = {"email": "seller@aashiana.demo", "password": "wrong-password"}
    for _ in range(5):
        assert (await client.post("/api/auth/login", json=bad)).status_code == 401
    r = await client.post("/api/auth/login", json=bad)
    assert r.status_code == 429 and int(r.headers["retry-after"]) > 0
    # even the right password is refused while locked, but another account is unaffected
    assert (await client.post("/api/auth/login", json={"email": "seller@aashiana.demo", "password": "Seller@123"})).status_code == 429
    assert (await client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "x"})).status_code == 401


async def test_successful_login_resets_the_failure_counter(client):
    bad = {"email": "seller@aashiana.demo", "password": "nope"}
    for _ in range(4):
        await client.post("/api/auth/login", json=bad)
    await login(client)
    for _ in range(4):
        assert (await client.post("/api/auth/login", json=bad)).status_code == 401


async def test_admin_login_is_limited_too(client):
    for _ in range(5):
        await client.post("/api/auth/admin/login", json={"email": "admin@aashiana.demo", "password": "bad"})
    assert (await client.post("/api/auth/admin/login", json={"email": "admin@aashiana.demo", "password": "Admin@123"})).status_code == 429


async def test_register_is_limited_per_ip(client):
    codes = [(await client.post("/api/auth/register", json={"name": "Some One", "email": f"u{i}@example.com", "password": "password123"})).status_code for i in range(12)]
    assert codes[:10] == [201] * 10 and codes[10:] == [429, 429]


# ---------- history ----------
async def test_history_crud_isolation_and_cap(client, alice, seller):
    assert (await client.get("/api/history")).status_code == 401
    assert (await client.get("/api/history", headers=alice)).json() == []
    h = (await client.post("/api/history", headers=alice, json={"kind": "Price check", "summary": "DHA 500 sq yd", "result": "Fair price"})).json()
    assert h["kind"] == "Price check" and h["id"] and h["at"]
    assert (await client.post("/api/history", headers=alice, json={"kind": "Nonsense", "summary": "x", "result": "y"})).status_code == 422
    assert (await client.get("/api/history", headers=seller)).json() == []  # private to each user
    for i in range(55):
        await client.post("/api/history", headers=alice, json={"kind": "Forecast", "summary": f"run {i}", "result": "ok"})
    rows = (await client.get("/api/history", headers=alice)).json()
    assert len(rows) == 50 and rows[0]["summary"] == "run 54"
    assert (await client.delete("/api/history", headers=alice)).status_code == 204
    assert (await client.get("/api/history", headers=alice)).json() == []


# ---------- development_items ----------
async def test_development_starts_empty_and_only_verified_is_public(client, alice, admin):
    assert (await client.get("/api/development")).json() == []
    body = {"area": "Clifton", "title": "Example project", "description": "From a public source", "sourceUrl": "https://example.org/plan"}
    assert (await client.post("/api/admin/development", headers=alice, json=body)).status_code == 403
    assert (await client.post("/api/admin/development", headers=admin, json={**body, "sourceUrl": "http://insecure"})).status_code == 422
    assert (await client.post("/api/admin/development", headers=admin, json={**{k: v for k, v in body.items() if k != "sourceUrl"}})).status_code == 422
    assert (await client.post("/api/admin/development", headers=admin, json={**body, "area": "Atlantis"})).status_code == 422
    item = (await client.post("/api/admin/development", headers=admin, json=body)).json()
    assert item["verifiedAt"] is None
    assert (await client.get("/api/development")).json() == []  # unverified is never public
    assert len((await client.get("/api/admin/development", headers=admin)).json()) == 1
    assert (await client.patch(f"/api/admin/development/{item['id']}", headers=admin, params={"verified": True})).json()["verifiedAt"]
    assert [d["title"] for d in (await client.get("/api/development", params={"area": "Clifton"})).json()] == ["Example project"]
    assert (await client.get("/api/development", params={"area": "DHA"})).json() == []
    assert (await client.delete(f"/api/admin/development/{item['id']}", headers=admin)).status_code == 204
    assert (await client.get("/api/development")).json() == []
