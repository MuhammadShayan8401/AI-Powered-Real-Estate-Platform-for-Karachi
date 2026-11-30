"""Area unit normalisation (proposal: marla, kanal, sq ft, sq yd). Karachi uses the 272.25 sq ft marla."""
SQFT_PER_UNIT = {"sq ft": 1.0, "sq yd": 9.0, "marla": 272.25, "kanal": 5445.0}
UNITS = tuple(SQFT_PER_UNIT)


def to_sqft(size: float, unit: str) -> float:
    return round(size * SQFT_PER_UNIT[unit], 2)
