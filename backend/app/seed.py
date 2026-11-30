"""Idempotent seed: Karachi areas (approximate centres), the two demo accounts, and the seven sample listings."""
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import get_settings
from .models import AreaScore, Location, Property, User, utcnow
from .security import hash_password
from .units import to_sqft

# Approximate area centre points (for map pins and nearby lookups); refine with surveyed boundaries later.
AREAS = {
    "DHA": (24.8003, 67.0645), "Clifton": (24.8138, 67.0300), "Gulshan-e-Iqbal": (24.9215, 67.0924),
    "Gulistan-e-Jauhar": (24.9180, 67.1360), "North Nazimabad": (24.9400, 67.0400), "Bahria Town Karachi": (25.0100, 67.3100),
    "Scheme 33": (24.9650, 67.1350), "PECHS": (24.8600, 67.0600), "Federal B Area": (24.9300, 67.0800), "Saddar": (24.8600, 67.0100),
}

# ILLUSTRATIVE SAMPLE DATA (same as the frontend's src/data/areas.ts). Replace with verified, sourced figures before any real use.
AREA_PROFILES = {
    "DHA": {
        "rate": 210000,
        "rent": 95000,
        "growth": 9.0,
        "note": "Planned residential neighbourhood.",
        "scores": {
            "Accessibility": 8.4,
            "Education": 8.0,
            "Healthcare": 8.6,
            "Connectivity": 8.2,
            "Lifestyle": 8.5,
            "Infrastructure": 8.7
        }
    },
    "Clifton": {
        "rate": 240000,
        "rent": 105000,
        "growth": 8.0,
        "note": "Coastal, apartment-heavy area.",
        "scores": {
            "Accessibility": 8.6,
            "Education": 8.1,
            "Healthcare": 8.4,
            "Connectivity": 8.5,
            "Lifestyle": 9.0,
            "Infrastructure": 8.6
        }
    },
    "Gulshan-e-Iqbal": {
        "rate": 120000,
        "rent": 58000,
        "growth": 7.0,
        "note": "Established mixed residential area.",
        "scores": {
            "Accessibility": 7.8,
            "Education": 8.2,
            "Healthcare": 7.6,
            "Connectivity": 8.0,
            "Lifestyle": 7.0,
            "Infrastructure": 6.8
        }
    },
    "Gulistan-e-Jauhar": {
        "rate": 105000,
        "rent": 52000,
        "growth": 7.5,
        "note": "Apartment-led residential area.",
        "scores": {
            "Accessibility": 7.4,
            "Education": 7.9,
            "Healthcare": 7.2,
            "Connectivity": 7.6,
            "Lifestyle": 6.8,
            "Infrastructure": 6.6
        }
    },
    "North Nazimabad": {
        "rate": 115000,
        "rent": 55000,
        "growth": 6.5,
        "note": "Long-established family neighbourhood.",
        "scores": {
            "Accessibility": 7.5,
            "Education": 8.0,
            "Healthcare": 7.5,
            "Connectivity": 7.7,
            "Lifestyle": 6.9,
            "Infrastructure": 6.7
        }
    },
    "Bahria Town Karachi": {
        "rate": 70000,
        "rent": 42000,
        "growth": 11.0,
        "note": "Gated community on the city's outskirts.",
        "scores": {
            "Accessibility": 6.2,
            "Education": 7.0,
            "Healthcare": 6.8,
            "Connectivity": 6.0,
            "Lifestyle": 7.8,
            "Infrastructure": 8.0
        }
    },
    "Scheme 33": {
        "rate": 60000,
        "rent": 38000,
        "growth": 10.0,
        "note": "Large developing residential zone.",
        "scores": {
            "Accessibility": 6.6,
            "Education": 6.8,
            "Healthcare": 6.4,
            "Connectivity": 6.5,
            "Lifestyle": 6.2,
            "Infrastructure": 6.0
        }
    },
    "PECHS": {
        "rate": 165000,
        "rent": 78000,
        "growth": 6.0,
        "note": "Central, dense residential area.",
        "scores": {
            "Accessibility": 8.3,
            "Education": 8.3,
            "Healthcare": 8.1,
            "Connectivity": 8.4,
            "Lifestyle": 7.6,
            "Infrastructure": 7.2
        }
    },
    "Federal B Area": {
        "rate": 95000,
        "rent": 48000,
        "growth": 6.0,
        "note": "Central residential and commercial mix.",
        "scores": {
            "Accessibility": 7.2,
            "Education": 7.4,
            "Healthcare": 7.3,
            "Connectivity": 7.1,
            "Lifestyle": 6.5,
            "Infrastructure": 6.4
        }
    },
    "Saddar": {
        "rate": 140000,
        "rent": 70000,
        "growth": 4.5,
        "note": "Historic commercial centre.",
        "scores": {
            "Accessibility": 8.8,
            "Education": 7.2,
            "Healthcare": 7.6,
            "Connectivity": 8.9,
            "Lifestyle": 6.8,
            "Infrastructure": 6.0
        }
    }
}

# Same illustrative listings as the frontend's sample data (prices are invented examples).
SAMPLES = [
    ("Modern 500 sq yd villa", "DHA", "House", "Buy", 185000000, 5, 6, 500, "sq yd", "/images/dha-modern-villa.webp", "Modern white villa with landscaped garden at dusk"),
    ("High-rise 3-bed apartment", "Clifton", "Apartment", "Buy", 62000000, 3, 3, 2100, "sq ft", "/images/clifton-residential-towers.webp", "White residential towers above a commercial podium"),
    ("Family apartment, tree-lined street", "Gulshan-e-Iqbal", "Apartment", "Buy", 24000000, 3, 3, 1650, "sq ft", "/images/gulshan-apartment-street.webp", "Apartment blocks along a paved residential street"),
    ("Two-storey family house", "North Nazimabad", "House", "Rent", 120000, 4, 3, 240, "sq yd", "/images/north-nazimabad-house.webp", "Two-storey house with a gated front lawn"),
    ("Residential plot near villa lanes", "Bahria Town Karachi", "Plot", "Buy", 14500000, 0, 0, 250, "sq yd", "/images/bahria-town-villas-street.webp", "Wide street lined with palm trees and villas"),
    ("Corner building, 2nd floor", "PECHS", "Apartment", "Buy", 38000000, 3, 2, 1400, "sq ft", "/images/pechs-corner-building.webp", "Three-storey corner residential building at sunset"),
    ("New-build 2-bed apartment", "Gulistan-e-Jauhar", "Apartment", "Rent", 65000, 2, 2, 1100, "sq ft", "/images/gulistan-jauhar-apartment-tower.webp", "Recently built apartment tower beside a main road"),
]


async def seed(db: AsyncSession) -> None:
    s = get_settings()
    for name, (lat, lng) in AREAS.items():
        loc = (await db.execute(select(Location).where(Location.name == name))).scalar_one_or_none()
        if loc is None:
            loc = Location(name=name, latitude=lat, longitude=lng)
            db.add(loc)
        prof = AREA_PROFILES[name]
        if loc.rate_per_sq_yd is None:  # only fill blanks, so later edits are never overwritten
            loc.rate_per_sq_yd, loc.rent_per_month, loc.growth_pct, loc.note, loc.is_sample = prof["rate"], prof["rent"], prof["growth"], prof["note"], True
            loc.scores = [AreaScore(factor=f, value=v) for f, v in prof["scores"].items()]
    await db.flush()
    if not s.seed_demo_data:
        await db.commit()
        return
    users: dict[str, User] = {}
    for email, name, pw, role in ((s.seller_email, "Demo Seller", s.seller_password, "User"), (s.admin_email, "Demo Admin", s.admin_password, "Admin")):
        u = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if not u:
            u = User(email=email, name=name, password_hash=hash_password(pw), role=role)
            db.add(u)
        users[role] = u
    await db.flush()
    if not (await db.execute(select(Property.id).where(Property.is_sample.is_(True)).limit(1))).first():
        locs = {l.name: l for l in (await db.execute(select(Location))).scalars()}
        for i, (title, area, typ, mode, price, beds, baths, size, unit, img, alt) in enumerate(SAMPLES):
            loc = locs[area]
            db.add(Property(
                owner_id=users["User"].id, location_id=loc.id, title=title, description=f"Sample listing for demonstration in {area}. Details are illustrative.",
                mode=mode, type=typ, status="Approved", price=price, size=size, unit=unit, size_sqft=to_sqft(size, unit), beds=beds, baths=baths,
                furnished="Not applicable", latitude=loc.latitude + ((i * 37) % 11 - 5) * 0.001, longitude=loc.longitude + ((i * 53) % 11 - 5) * 0.001,
                seller_name="Aashiana Demo", seller_phone="", seller_email=s.seller_email, is_sample=True, cover_image=img, cover_alt=alt,
                submitted_at=utcnow(), moderated_at=utcnow(),
            ))
    await db.commit()
