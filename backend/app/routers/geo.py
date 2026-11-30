"""Nearby facilities from OpenStreetMap (Overpass API), with a small in-memory cache to respect public rate limits."""
import math
import time
from typing import Annotated

import httpx
from fastapi import APIRouter, Query

from ..config import get_settings
from ..schemas import NearbyItem, NearbyOut

router = APIRouter(prefix="/api/geo", tags=["geo"])
CACHE: dict[tuple, tuple[float, NearbyOut]] = {}
TTL = 6 * 3600

# category -> Overpass tag filters
CATEGORIES: dict[str, list[str]] = {
    "School": ['["amenity"="school"]', '["amenity"="college"]'],
    "Hospital": ['["amenity"="hospital"]', '["amenity"="clinic"]'],
    "Park": ['["leisure"="park"]'],
    "Market": ['["amenity"="marketplace"]', '["shop"="supermarket"]', '["shop"="mall"]'],
    "Mosque": ['["amenity"="place_of_worship"]["religion"="muslim"]'],
    "Transit": ['["highway"="bus_stop"]', '["public_transport"="station"]'],
}


def build_query(lat: float, lng: float, radius: int) -> str:
    parts = [f"nwr(around:{radius},{lat},{lng}){f};" for fs in CATEGORIES.values() for f in fs]
    return f"[out:json][timeout:20];({''.join(parts)});out center 150;"


def classify(tags: dict) -> str | None:
    a, l, s, h, r, pt = (tags.get(k) for k in ("amenity", "leisure", "shop", "highway", "religion", "public_transport"))
    if a in ("school", "college"):
        return "School"
    if a in ("hospital", "clinic"):
        return "Hospital"
    if l == "park":
        return "Park"
    if a == "marketplace" or s in ("supermarket", "mall"):
        return "Market"
    if a == "place_of_worship" and r == "muslim":
        return "Mosque"
    if h == "bus_stop" or pt == "station":
        return "Transit"
    return None


def distance_m(lat1: float, lon1: float, lat2: float, lon2: float) -> int:
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return int(6371000 * 2 * math.asin(math.sqrt(a)))


async def fetch_overpass(query: str) -> dict:
    async with httpx.AsyncClient(timeout=25, headers={"User-Agent": "Aashiana-FYP/1.0 (SSUET student project)"}) as client:
        r = await client.post(get_settings().overpass_url, data={"data": query})
        r.raise_for_status()
        return r.json()


@router.get("/nearby", response_model=NearbyOut)
async def nearby(
    lat: Annotated[float, Query(ge=23.5, le=26.0)], lng: Annotated[float, Query(ge=66.0, le=68.5)],
    radius_m: Annotated[int, Query(ge=100, le=3000)] = 1000,
):
    key = (round(lat, 3), round(lng, 3), radius_m)
    hit = CACHE.get(key)
    if hit and time.time() - hit[0] < TTL:
        return hit[1]
    try:
        data = await fetch_overpass(build_query(lat, lng, radius_m))
    except (httpx.HTTPError, ValueError):
        # OpenStreetMap services can be slow or rate limited: degrade gracefully, never fail the listing page.
        return NearbyOut(latitude=lat, longitude=lng, radius_m=radius_m, counts={}, items=[], source="OpenStreetMap (Overpass)", available=False)
    items: list[NearbyItem] = []
    for el in data.get("elements", []):
        tags = el.get("tags") or {}
        cat = classify(tags)
        elat, elng = el.get("lat"), el.get("lon")
        if elat is None and el.get("center"):
            elat, elng = el["center"].get("lat"), el["center"].get("lon")
        if not cat or elat is None or elng is None:
            continue
        items.append(NearbyItem(category=cat, name=tags.get("name") or tags.get("name:en") or cat, latitude=elat, longitude=elng, distance_m=distance_m(lat, lng, elat, elng)))
    items.sort(key=lambda i: i.distance_m)
    counts: dict[str, int] = {c: 0 for c in CATEGORIES}
    for i in items:
        counts[i.category] += 1
    out = NearbyOut(latitude=lat, longitude=lng, radius_m=radius_m, counts=counts, items=items[:60], source="OpenStreetMap (Overpass)", available=True)
    CACHE[key] = (time.time(), out)
    return out
