#!/usr/bin/env python3
"""End-to-end walkthrough of the Aashiana API (Phase 1). Run it against a live backend:

    python scripts/demo_walkthrough.py --api http://localhost:8000
    python scripts/demo_walkthrough.py --api https://aashiana-api.onrender.com --admin-password '<your admin password>' --lockout

It creates a throwaway seller (random email), posts and moderates one listing, then deletes it. Needs: pip install httpx
"""
import argparse
import base64
import secrets
import struct
import sys
import time
import zlib

import httpx

GREEN, RED, DIM, END = "\033[32m", "\033[31m", "\033[2m", "\033[0m"
passed = failed = 0


def png() -> str:
    """A valid 1x1 PNG as a data URI (so the upload and header check are exercised for real)."""
    def chunk(t: bytes, d: bytes) -> bytes:
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    raw = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"\x00\xb4\x53\x2a")) + chunk(b"IEND", b"")
    return "data:image/png;base64," + base64.b64encode(raw).decode()


def step(title: str) -> None:
    print(f"\n{title}")


def check(label: str, ok: bool, detail: str = "") -> bool:
    global passed, failed
    passed, failed = passed + ok, failed + (not ok)
    print(f"  {GREEN}✓{END} {label}" if ok else f"  {RED}✗ {label}{END} {DIM}{detail}{END}")
    return ok


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--api", default="http://localhost:8000")
    ap.add_argument("--admin-email", default="admin@aashiana.demo")
    ap.add_argument("--admin-password", default="Admin@123")
    ap.add_argument("--lockout", action="store_true", help="also demonstrate login rate limiting (uses a made-up email)")
    a = ap.parse_args()
    c = httpx.Client(base_url=a.api.rstrip("/"), timeout=60)
    auth = lambda t: {"Authorization": f"Bearer {t}"}

    step("1. Backend is up (first request can take ~30 s on a sleeping free host)")
    r = c.get("/health")
    if not check("GET /health", r.status_code == 200, r.text):
        return 1

    step("2. Public data: areas and sample listings")
    areas = c.get("/api/areas").json()
    check(f"{len(areas)} Karachi areas with rates and location scores", len(areas) >= 10 and "scores" in areas[0])
    page = c.get("/api/properties", params={"page_size": 50}).json()
    ids_ok = all(isinstance(i["id"], int) if i["isSample"] else str(i["id"]).startswith("u-") for i in page["items"])
    check(f"{page['total']} public listings (samples have numeric ids, seller listings u-<n>)", page["total"] >= 1 and ids_ok)

    step("3. A seller signs up and posts a listing")
    email = f"demo-{secrets.token_hex(4)}@example.com"
    r = c.post("/api/auth/register", json={"name": "Walkthrough Seller", "email": email, "password": "Demo-pass-123"})
    check("POST /api/auth/register", r.status_code == 201, r.text)
    seller = r.json()
    ls = {
        "title": "Walkthrough 10 marla house", "description": "Created by the demo script to show the full listing flow.", "mode": "Buy", "type": "House",
        "area": "Gulshan-e-Iqbal", "address": "Block 7", "landmark": "Near the park", "price": 42000000, "size": 10, "unit": "marla", "beds": 4, "baths": 3,
        "parking": True, "furnished": "Unfurnished", "images": [png()], "seller": {"name": "Walkthrough Seller", "phone": "03001234567", "email": email},
        "latitude": 24.9230, "longitude": 67.0940, "submit": True,
    }
    r = c.post("/api/properties", json=ls, headers=auth(seller["accessToken"]))
    ok = check("POST /api/properties (10 marla, exact map pin, photo)", r.status_code == 201, r.text)
    if not ok:
        return 1
    p = r.json()
    check(f"seller listing id uses the u- prefix ({p['id']}), status {p['status']}", str(p["id"]).startswith("u-") and p["status"] == "Pending Approval")
    check("photo was stored as a file under /uploads", p["images"][0].startswith("/uploads/"))
    check("exact pin kept", (p["latitude"], p["longitude"]) == (24.9230, 67.0940))
    check("not visible publicly while pending", c.get(f"/api/properties/{p['id']}").status_code == 404)

    step("4. An administrator reviews it")
    r = c.post("/api/auth/admin/login", json={"email": a.admin_email, "password": a.admin_password})
    if not check("POST /api/auth/admin/login", r.status_code == 200, "wrong admin password? use --admin-password"):
        c.delete(f"/api/properties/{p['id']}", headers=auth(seller["accessToken"]))
        return 1
    admin = r.json()
    check("admin role is 'Admin'", admin["user"]["role"] == "Admin")
    check("normal users cannot moderate", c.post(f"/api/admin/properties/{p['id']}/approve", headers=auth(seller["accessToken"])).status_code == 403)
    r = c.post(f"/api/admin/properties/{p['id']}/approve", headers=auth(admin["accessToken"]))
    check("POST /api/admin/properties/{id}/approve", r.status_code == 200 and r.json()["status"] == "Approved", r.text)

    step("5. Buyers find it with the multi-filter search")
    q = c.get("/api/properties", params={"area": "Gulshan-e-Iqbal", "type": "House", "min_beds": 4, "min_baths": 3, "min_size": 8, "size_unit": "marla", "max_price": 50000000}).json()
    check("area + type + beds + baths + size (marla) + price filters", p["id"] in [i["id"] for i in q["items"]])
    near = c.get("/api/properties", params={"lat": 24.9232, "lng": 67.0942, "radius_km": 1, "sort": "distance"}).json()
    check("radius search (1 km) returns it first", near["items"] and near["items"][0]["id"] == p["id"])
    check("keyword search", p["id"] in [i["id"] for i in c.get("/api/properties", params={"q": "walkthrough marla"}).json()["items"]])
    img = c.get(a.api.rstrip("/") + p["images"][0])
    check("stored photo is served", img.status_code == 200 and img.content[:4] == b"\x89PNG")

    step("6. A buyer saves it and uses the tools")
    buyer = c.post("/api/auth/register", json={"name": "Walkthrough Buyer", "email": f"buyer-{secrets.token_hex(4)}@example.com", "password": "Demo-pass-123"}).json()
    check("PUT /api/favorites/{id}", c.put(f"/api/favorites/{p['id']}", headers=auth(buyer["accessToken"])).status_code == 204)
    check("favourite ids use the same contract ids", p["id"] in c.get("/api/favorites/ids", headers=auth(buyer["accessToken"])).json())
    h = c.post("/api/history", json={"kind": "Price check", "summary": "10 marla, Gulshan", "result": "Fair price"}, headers=auth(buyer["accessToken"]))
    check("history entry saved to the account", h.status_code == 201 and len(c.get("/api/history", headers=auth(buyer["accessToken"])).json()) == 1)
    n = c.get("/api/geo/nearby", params={"lat": 24.9230, "lng": 67.0940}, timeout=60).json()
    check(f"nearby facilities (OpenStreetMap): {n['counts'] if n['available'] else 'service unavailable, handled gracefully'}", True)
    check("future-development list is empty until a verified source is added", c.get("/api/development").json() == [])

    step("7. Sessions: refresh tokens and sign-out")
    new = c.post("/api/auth/refresh", json={"refreshToken": buyer["refreshToken"]}).json()
    check("refresh token rotated", new["refreshToken"] != buyer["refreshToken"] and c.get("/api/auth/me", headers=auth(new["accessToken"])).status_code == 200)
    check("the old refresh token no longer works", c.post("/api/auth/refresh", json={"refreshToken": buyer["refreshToken"]}).status_code == 401)
    c.post("/api/auth/logout", json={"refreshToken": new["refreshToken"]})
    check("after logout the refresh token is dead", c.post("/api/auth/refresh", json={"refreshToken": new["refreshToken"]}).status_code == 401)

    if a.lockout:
        step("8. Brute-force protection")
        bad = {"email": f"nobody-{secrets.token_hex(3)}@example.com", "password": "wrong"}
        codes = [c.post("/api/auth/login", json=bad).status_code for _ in range(6)]
        check(f"5 wrong passwords then HTTP 429 ({codes})", codes[:5] == [401] * 5 and codes[5] == 429)

    step("9. Clean up")
    check("seller deletes the listing (its photo file is removed too)", c.delete(f"/api/properties/{p['id']}", headers=auth(seller["accessToken"])).status_code == 204)
    check("the photo is gone", c.get(a.api.rstrip("/") + p["images"][0]).status_code == 404)

    print(f"\n{GREEN if not failed else RED}{passed} passed, {failed} failed{END}")
    return 1 if failed else 0


if __name__ == "__main__":
    t = time.time()
    code = main()
    print(f"{DIM}{time.time() - t:.1f}s{END}")
    sys.exit(code)
