from .models import Property
from .refs import make_ref
from .schemas import PropertyOut, SellerIn


def property_out(p: Property, full: bool = True) -> PropertyOut:
    """full=False (list endpoints) returns only the cover image: listing photos are stored as data URIs and would bloat search pages."""
    images = [i.url for i in p.images] or ([p.cover_image] if p.cover_image else [])
    if not full:
        images = images[:1]
    return PropertyOut(
        id=make_ref(p), title=p.title, description=p.description, mode=p.mode, type=p.type, area=p.location.name,
        address=p.address, landmark=p.landmark, price=p.price, size=p.size, unit=p.unit, size_sqft=p.size_sqft,
        beds=p.beds, baths=p.baths, parking=p.parking, furnished=p.furnished, images=images,
        image=images[0] if images else "", alt=p.cover_alt or f"{p.title} in {p.location.name}",
        seller=SellerIn(name=p.seller_name, phone=p.seller_phone, email=p.seller_email),
        latitude=p.latitude, longitude=p.longitude, status=p.status, owner_email=p.owner.email if p.owner else "",
        is_sample=p.is_sample, rejection_reason=p.rejection_reason, created_at=p.created_at, updated_at=p.updated_at,
        submitted_at=p.submitted_at, moderated_at=p.moderated_at,
    )
