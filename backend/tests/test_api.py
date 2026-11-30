from pathlib import Path

from tests.conftest import img, listing


async def test_health(client):
    assert (await client.get("/health")).json()["status"] == "ok"


# ---------- auth ----------
async def test_register_login_me(client):
    r = await client.post("/api/auth/register", json={"name": "Bob Ali", "email": "Bob@Example.com", "password": "password123"})
    assert r.status_code == 201 and r.json()["user"]["role"] == "User" and r.json()["user"]["email"] == "bob@example.com"
    assert (await client.post("/api/auth/register", json={"name": "Bob Ali", "email": "bob@example.com", "password": "password123"})).status_code == 409
    login = await client.post("/api/auth/login", json={"email": "bob@example.com", "password": "password123"})
    me = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {login.json()['accessToken']}"})
    assert me.json()["name"] == "Bob Ali" and "password" not in me.text


async def test_bad_credentials_and_validation(client):
    assert (await client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "x"})).status_code == 401
    assert (await client.post("/api/auth/register", json={"name": "A", "email": "bad", "password": "short"})).status_code == 422
    assert (await client.get("/api/auth/me")).status_code == 401
    assert (await client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"})).status_code == 401


async def test_admin_and_user_logins_are_separate(client):
    assert (await client.post("/api/auth/login", json={"email": "admin@aashiana.demo", "password": "Admin@123"})).status_code == 403
    assert (await client.post("/api/auth/admin/login", json={"email": "seller@aashiana.demo", "password": "Seller@123"})).status_code == 401


async def test_admin_routes_need_admin(client, seller, alice):
    assert (await client.get("/api/admin/stats")).status_code == 401
    assert (await client.get("/api/admin/stats", headers=seller)).status_code == 403
    assert (await client.get("/api/admin/users", headers=alice)).status_code == 403


async def test_profile_update(client, alice):
    r = await client.patch("/api/users/me", headers=alice, json={"phone": "0300111"})
    assert r.json()["phone"] == "0300111"


# ---------- CRUD + moderation lifecycle ----------
async def test_listing_lifecycle(client, alice, admin):
    r = await client.post("/api/properties", headers=alice, json=listing())
    assert r.status_code == 201
    p = r.json()
    assert p["status"] == "Pending Approval" and p["sizeSqft"] == 1500 and p["area"] == "Gulshan-e-Iqbal"
    pid = p["id"]
    # not public until approved
    assert (await client.get(f"/api/properties/{pid}")).status_code == 404
    assert pid not in [x["id"] for x in (await client.get("/api/properties")).json()["items"]]
    assert (await client.get(f"/api/properties/{pid}", headers=alice)).status_code == 200  # owner can see
    assert len((await client.get(f"/api/properties/{pid}", headers=alice)).json()["images"]) == 1
    # admin approves
    assert (await client.post(f"/api/admin/properties/{pid}/approve", headers=admin)).json()["status"] == "Approved"
    assert (await client.get(f"/api/properties/{pid}")).status_code == 200
    # editing an approved listing sends it back to review and removes it from public view
    r = await client.put(f"/api/properties/{pid}", headers=alice, json=listing(price=26000000))
    assert r.json()["status"] == "Pending Approval" and r.json()["price"] == 26000000
    assert (await client.get(f"/api/properties/{pid}")).status_code == 404
    # reject needs a reason, then the seller sees it
    assert (await client.post(f"/api/admin/properties/{pid}/reject", headers=admin, json={"reason": ""})).status_code == 422
    rj = await client.post(f"/api/admin/properties/{pid}/reject", headers=admin, json={"reason": "Photos are blurry"})
    assert rj.json()["status"] == "Rejected"
    mine = (await client.get("/api/properties/mine", headers=alice)).json()
    assert mine[0]["rejectionReason"] == "Photos are blurry"
    # approving something that is not pending is a conflict
    assert (await client.post(f"/api/admin/properties/{pid}/approve", headers=admin)).status_code == 409
    # resubmit -> approve -> mark sold
    await client.put(f"/api/properties/{pid}", headers=alice, json=listing())
    await client.post(f"/api/admin/properties/{pid}/approve", headers=admin)
    assert (await client.post(f"/api/properties/{pid}/close", headers=alice)).json()["status"] == "Sold"
    assert (await client.put(f"/api/properties/{pid}", headers=alice, json=listing())).status_code == 409  # closed
    assert (await client.delete(f"/api/properties/{pid}", headers=alice)).status_code == 204
    assert (await client.get(f"/api/properties/{pid}", headers=alice)).status_code == 404


async def test_draft_stays_draft(client, alice):
    p = (await client.post("/api/properties", headers=alice, json=listing(submit=False))).json()
    assert p["status"] == "Draft"
    assert (await client.put(f"/api/properties/{p['id']}", headers=alice, json=listing(submit=False, title="Renamed draft"))).json()["status"] == "Draft"
    assert (await client.put(f"/api/properties/{p['id']}", headers=alice, json=listing(submit=True))).json()["status"] == "Pending Approval"


async def test_ownership_enforced(client, alice, seller, admin):
    pid = (await client.post("/api/properties", headers=alice, json=listing())).json()["id"]
    assert (await client.put(f"/api/properties/{pid}", headers=seller, json=listing())).status_code == 404
    assert (await client.delete(f"/api/properties/{pid}", headers=seller)).status_code == 404
    assert (await client.post(f"/api/properties/{pid}/close", headers=seller)).status_code == 404
    assert (await client.post("/api/properties", json=listing())).status_code == 401
    assert (await client.delete(f"/api/properties/{pid}", headers=admin)).status_code == 204  # admin may remove


async def test_input_validation(client, alice):
    assert (await client.post("/api/properties", headers=alice, json=listing(area="Atlantis"))).status_code == 422
    assert (await client.post("/api/properties", headers=alice, json=listing(price=-5))).status_code == 422
    assert (await client.post("/api/properties", headers=alice, json=listing(images=["javascript:alert(1)"]))).status_code == 422
    assert (await client.post("/api/properties", headers=alice, json=listing(latitude=10, longitude=10))).status_code == 422
    plot = (await client.post("/api/properties", headers=alice, json=listing(type="Plot", beds=4, baths=3, furnished="Furnished"))).json()
    assert plot["beds"] == 0 and plot["baths"] == 0 and plot["furnished"] == "Not applicable"


# ---------- multi-filter search ----------
async def search(client, **params):
    r = await client.get("/api/properties", params=params)
    assert r.status_code == 200, r.text
    return r.json()


async def test_search_filters(client):
    assert (await search(client))["total"] == 7  # seeded samples, all approved
    assert {p["area"] for p in (await search(client, area="DHA"))["items"]} == {"DHA"}
    assert (await search(client, area=["DHA", "Clifton"]))["total"] == 2
    assert (await search(client, mode="Rent"))["total"] == 2
    assert (await search(client, type="Plot"))["total"] == 1
    r = await search(client, min_price=20000000, max_price=70000000)
    assert all(20000000 <= p["price"] <= 70000000 for p in r["items"]) and r["total"] == 3
    assert all(p["beds"] >= 4 for p in (await search(client, min_beds=4))["items"])
    assert (await search(client, q="villa"))["total"] >= 1
    assert (await search(client, q="villa clifton"))["total"] == 0  # every keyword must match
    # size filter normalises units: 500 sq yd = 4500 sq ft
    assert (await search(client, min_size=4000))["total"] == 1
    assert (await search(client, min_size=400, size_unit="sq yd"))["total"] == 1
    assert (await search(client, q="100%"))["total"] == 0  # LIKE wildcards are escaped


async def test_search_sort_and_paging(client):
    asc = [p["price"] for p in (await search(client, mode="Buy", sort="price_asc"))["items"]]
    assert asc == sorted(asc)
    r = await search(client, page_size=3, page=2)
    assert len(r["items"]) == 3 and r["total"] == 7 and r["page"] == 2
    assert (await client.get("/api/properties", params={"page_size": 500})).status_code == 422


async def test_search_radius(client):
    near_dha = await search(client, lat=24.8003, lng=67.0645, radius_km=3)
    assert 1 <= near_dha["total"] < 7 and all(p["area"] in ("DHA", "Clifton", "PECHS", "Saddar") for p in near_dha["items"])
    ordered = await search(client, lat=24.8003, lng=67.0645, sort="distance")
    assert ordered["items"][0]["area"] in ("DHA", "Clifton")
    assert (await client.get("/api/properties", params={"lat": 24.8})).status_code == 422


async def test_areas_and_pins(client, alice):
    areas = (await client.get("/api/areas")).json()
    assert len(areas) == 10 and {"name", "latitude", "longitude"} <= set(areas[0])
    p = (await client.post("/api/properties", headers=alice, json=listing())).json()
    assert abs(p["latitude"] - 24.9215) < 0.02 and abs(p["longitude"] - 67.0924) < 0.02
    pinned = (await client.post("/api/properties", headers=alice, json=listing(latitude=24.93, longitude=67.1))).json()
    assert (pinned["latitude"], pinned["longitude"]) == (24.93, 67.1)


# ---------- favourites ----------
async def test_favorites(client, alice):
    assert (await client.get("/api/favorites")).status_code == 401
    assert (await client.put("/api/favorites/1", headers=alice)).status_code == 204
    assert (await client.put("/api/favorites/1", headers=alice)).status_code == 204  # idempotent
    assert (await client.get("/api/favorites/ids", headers=alice)).json() == [1]
    assert [p["id"] for p in (await client.get("/api/favorites", headers=alice)).json()] == [1]
    assert (await client.put("/api/favorites/999", headers=alice)).status_code == 404
    pending = (await client.post("/api/properties", headers=alice, json=listing())).json()["id"]
    assert (await client.put(f"/api/favorites/{pending}", headers=alice)).status_code == 404  # not public
    assert (await client.delete("/api/favorites/1", headers=alice)).status_code == 204
    assert (await client.get("/api/favorites/ids", headers=alice)).json() == []


# ---------- admin ----------
async def test_admin_stats_users_and_guards(client, alice, admin):
    await client.post("/api/properties", headers=alice, json=listing())
    s = (await client.get("/api/admin/stats", headers=admin)).json()
    assert s["pending"] == 1 and s["sampleProperties"] == 7 and s["sellerProperties"] == 1 and s["users"] == 3
    pend = (await client.get("/api/admin/properties", headers=admin, params={"status": "Pending Approval"})).json()
    assert len(pend) == 1 and pend[0]["ownerEmail"] == "alice@example.com"
    users = (await client.get("/api/admin/users", headers=admin)).json()
    alice_id = next(u["id"] for u in users if u["email"] == "alice@example.com")
    assert (await client.patch(f"/api/admin/users/{alice_id}", headers=admin, json={"isActive": False})).json()["isActive"] is False
    assert (await client.get("/api/auth/me", headers=alice)).status_code == 401  # disabled accounts lose access immediately
    assert (await client.post("/api/auth/login", json={"email": "alice@example.com", "password": "password123"})).status_code == 401
    me_id = next(u["id"] for u in users if u["role"] == "Admin")
    assert (await client.patch(f"/api/admin/users/{me_id}", headers=admin, json={"isActive": False})).status_code == 409


# ---------- OpenStreetMap nearby ----------
async def test_nearby_parses_overpass_and_caches(client, monkeypatch):
    from app.routers import geo
    geo.CACHE.clear()
    calls = []

    async def fake(query):
        calls.append(query)
        return {"elements": [
            {"type": "node", "lat": 24.9220, "lon": 67.0930, "tags": {"amenity": "school", "name": "City School"}},
            {"type": "way", "center": {"lat": 24.9230, "lon": 67.0940}, "tags": {"leisure": "park"}},
            {"type": "node", "lat": 24.9, "lon": 67.0, "tags": {"amenity": "bench"}},
        ]}

    monkeypatch.setattr(geo, "fetch_overpass", fake)
    r = (await client.get("/api/geo/nearby", params={"lat": 24.9215, "lng": 67.0924})).json()
    assert r["available"] and r["counts"]["School"] == 1 and r["counts"]["Park"] == 1 and r["items"][0]["name"] == "City School"
    await client.get("/api/geo/nearby", params={"lat": 24.9215, "lng": 67.0924})
    assert len(calls) == 1  # second call served from cache
    assert (await client.get("/api/geo/nearby", params={"lat": 10, "lng": 10})).status_code == 422


async def test_nearby_degrades_when_overpass_down(client, monkeypatch):
    import httpx
    from app.routers import geo
    geo.CACHE.clear()

    async def boom(query):
        raise httpx.ConnectError("down")

    monkeypatch.setattr(geo, "fetch_overpass", boom)
    r = await client.get("/api/geo/nearby", params={"lat": 24.9, "lng": 67.0})
    assert r.status_code == 200 and r.json()["available"] is False


async def test_list_endpoints_return_cover_image_only(client, alice, admin):
    pid = (await client.post("/api/properties", headers=alice, json=listing(images=[img("a"), img("b"), img("c")]))).json()["id"]
    await client.post(f"/api/admin/properties/{pid}/approve", headers=admin)
    assert len((await client.get(f"/api/properties/{pid}")).json()["images"]) == 3
    hit = next(p for p in (await client.get("/api/properties", params={"q": "Test 3-bed"})).json()["items"] if p["id"] == pid)
    assert len(hit["images"]) == 1 and hit["images"][0].startswith("/uploads/")


# ---------- areas (DB-backed profiles) ----------
async def test_area_profiles(client):
    areas = {a["name"]: a for a in (await client.get("/api/areas")).json()}
    dha = areas["DHA"]
    assert dha["ratePerSqYd"] == 210000 and dha["rentPerMonth"] == 95000 and dha["growthPct"] == 9
    assert set(dha["scores"]) == {"Accessibility", "Education", "Healthcare", "Connectivity", "Lifestyle", "Infrastructure"}
    assert dha["scores"]["Healthcare"] == 8.6 and dha["isSample"] is True
    assert (await client.get("/api/areas/Saddar")).json()["growthPct"] == 4.5
    assert (await client.get("/api/areas/Atlantis")).status_code == 404


# ---------- image storage ----------
def stored(url: str) -> Path:
    return Path("./test_uploads") / url.removeprefix("/uploads/")


async def test_data_uris_become_files_and_are_served(client, alice):
    p = (await client.post("/api/properties", headers=alice, json=listing(images=[img("a"), img("b")]))).json()
    assert all(u.startswith("/uploads/") and u.endswith(".jpg") for u in p["images"]) and stored(p["images"][0]).exists()
    served = await client.get(p["images"][0])
    assert served.status_code == 200 and served.content.startswith(b"\xff\xd8\xff")


async def test_upload_endpoint_and_validation(client, alice):
    assert (await client.post("/api/uploads", json={"dataUrl": img()})).status_code == 401
    ok = await client.post("/api/uploads", headers=alice, json={"dataUrl": img("z")})
    assert ok.status_code == 201 and stored(ok.json()["url"]).exists()
    bad_type = "data:image/jpeg;base64," + __import__("base64").b64encode(b"<html>not an image</html>").decode()
    assert (await client.post("/api/uploads", headers=alice, json={"dataUrl": bad_type})).status_code == 422
    assert (await client.post("/api/uploads", headers=alice, json={"dataUrl": "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="})).status_code == 422
    big = "data:image/jpeg;base64," + __import__("base64").b64encode(b"\xff\xd8\xff" + b"0" * (3 * 1024 * 1024 + 10)).decode()
    assert (await client.post("/api/uploads", headers=alice, json={"dataUrl": big})).status_code == 422
    assert (await client.post("/api/properties", headers=alice, json=listing(images=[bad_type]))).status_code == 422


async def test_files_are_cleaned_up_safely(client, alice, seller):
    a = (await client.post("/api/properties", headers=alice, json=listing(images=[img("a")]))).json()
    keep, old = a["images"][0], None
    # edit: keep the stored image, add a new one -> old file stays
    b = (await client.put(f"/api/properties/{a['id']}", headers=alice, json=listing(images=[keep, img("n")]))).json()
    assert keep in b["images"] and stored(keep).exists() and len(b["images"]) == 2
    # edit: drop the first image -> its file is deleted
    c = (await client.put(f"/api/properties/{a['id']}", headers=alice, json=listing(images=[b["images"][1]]))).json()
    assert not stored(keep).exists() and stored(c["images"][0]).exists()
    # a second listing referencing the same file keeps it alive when the first is deleted
    other = (await client.post("/api/properties", headers=seller, json=listing(images=[c["images"][0]]))).json()
    await client.delete(f"/api/properties/{a['id']}", headers=alice)
    assert stored(other["images"][0]).exists()
    await client.delete(f"/api/properties/{other['id']}", headers=seller)
    assert not stored(other["images"][0]).exists()


async def test_draft_needs_only_a_title_but_submission_needs_price_and_size(client, alice):
    d = await client.post("/api/properties", headers=alice, json=listing(submit=False, price=0, size=0, description="", address=""))
    assert d.status_code == 201 and d.json()["status"] == "Draft"
    assert (await client.post("/api/properties", headers=alice, json=listing(submit=True, price=0))).status_code == 422
    assert (await client.post("/api/properties", headers=alice, json=listing(submit=True, size=0))).status_code == 422
    assert (await client.put(f"/api/properties/{d.json()['id']}", headers=alice, json=listing(submit=True, price=0))).status_code == 422
    assert (await client.put(f"/api/properties/{d.json()['id']}", headers=alice, json=listing(submit=True))).json()["status"] == "Pending Approval"
