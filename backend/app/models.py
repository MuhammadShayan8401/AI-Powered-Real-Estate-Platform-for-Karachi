"""ERD from the blueprint (Sprint 0): Users, Properties, Images, Locations, Favorites."""
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(10), default="User")  # "User" | "Admin" (handoff guide)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    properties: Mapped[list["Property"]] = relationship(back_populates="owner", cascade="all, delete-orphan")
    favorites: Mapped[list["Favorite"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Location(Base):
    """A named Karachi area with an approximate centre point (used for map pins and nearby-facility lookups)."""
    __tablename__ = "locations"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    # Area profile (handoff guide "areas" table). ILLUSTRATIVE SAMPLE DATA until verified sources replace it.
    rate_per_sq_yd: Mapped[float | None] = mapped_column(Float, nullable=True)
    rent_per_month: Mapped[float | None] = mapped_column(Float, nullable=True)
    growth_pct: Mapped[float | None] = mapped_column(Float, nullable=True)
    note: Mapped[str] = mapped_column(String(255), default="")
    is_sample: Mapped[bool] = mapped_column(Boolean, default=True)
    scores: Mapped[list["AreaScore"]] = relationship(cascade="all, delete-orphan", lazy="selectin", order_by="AreaScore.id")


class AreaScore(Base):
    """Location-factor score (Accessibility, Education, ...) for an area, 0-10."""
    __tablename__ = "area_scores"
    __table_args__ = (UniqueConstraint("location_id", "factor", name="uq_area_factor"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    location_id: Mapped[int] = mapped_column(ForeignKey("locations.id", ondelete="CASCADE"), index=True)
    factor: Mapped[str] = mapped_column(String(40))
    value: Mapped[float] = mapped_column(Float)


class Property(Base):
    __tablename__ = "properties"
    __table_args__ = (
        Index("ix_properties_status_mode_price", "status", "mode", "price"),
        Index("ix_properties_geo", "latitude", "longitude"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    location_id: Mapped[int] = mapped_column(ForeignKey("locations.id"), index=True)

    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text, default="")
    mode: Mapped[str] = mapped_column(String(8))  # Buy | Rent
    type: Mapped[str] = mapped_column(String(12), index=True)  # House | Apartment | Plot
    status: Mapped[str] = mapped_column(String(20), default="Draft", index=True)
    price: Mapped[float] = mapped_column(Float)
    size: Mapped[float] = mapped_column(Float)
    unit: Mapped[str] = mapped_column(String(8))  # sq ft | sq yd | marla | kanal
    size_sqft: Mapped[float] = mapped_column(Float, index=True)  # normalised for range filters
    beds: Mapped[int] = mapped_column(Integer, default=0)
    baths: Mapped[int] = mapped_column(Integer, default=0)
    parking: Mapped[bool] = mapped_column(Boolean, default=False)
    furnished: Mapped[str] = mapped_column(String(16), default="Not applicable")
    address: Mapped[str] = mapped_column(String(255), default="")
    landmark: Mapped[str] = mapped_column(String(160), default="")
    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)

    seller_name: Mapped[str] = mapped_column(String(120), default="")
    seller_phone: Mapped[str] = mapped_column(String(40), default="")
    seller_email: Mapped[str] = mapped_column(String(255), default="")

    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_sample: Mapped[bool] = mapped_column(Boolean, default=False)
    cover_image: Mapped[str | None] = mapped_column(String(255), nullable=True)  # static path used by seeded sample listings
    cover_alt: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    moderated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    owner: Mapped[User] = relationship(back_populates="properties", lazy="joined")
    location: Mapped[Location] = relationship(lazy="joined")
    images: Mapped[list["PropertyImage"]] = relationship(
        back_populates="property", cascade="all, delete-orphan", order_by="PropertyImage.position", lazy="selectin"
    )
    favorited_by: Mapped[list["Favorite"]] = relationship(back_populates="property", cascade="all, delete-orphan")


class PropertyImage(Base):
    __tablename__ = "property_images"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    url: Mapped[str] = mapped_column(Text)  # https URL, site path, or a small resized data: URI from the browser
    position: Mapped[int] = mapped_column(Integer, default=0)
    property: Mapped[Property] = relationship(back_populates="images")


class Favorite(Base):
    __tablename__ = "favorites"
    __table_args__ = (UniqueConstraint("user_id", "property_id", name="uq_favorite"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    user: Mapped[User] = relationship(back_populates="favorites")
    property: Mapped[Property] = relationship(back_populates="favorited_by")


class RefreshToken(Base):
    """Opaque, rotating refresh tokens (only a SHA-256 hash is stored, so a database leak cannot be replayed)."""
    __tablename__ = "refresh_tokens"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class PriceCheck(Base):
    """Dashboard history (Price check / Investment / Forecast runs)."""
    __tablename__ = "price_checks"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(20))
    summary: Mapped[str] = mapped_column(String(300))
    result: Mapped[str] = mapped_column(String(300))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class DevelopmentItem(Base):
    """Planned/ongoing development projects. Stays EMPTY until a verified public source exists; unverified rows are never shown publicly."""
    __tablename__ = "development_items"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    area_id: Mapped[int] = mapped_column(ForeignKey("locations.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    source_url: Mapped[str] = mapped_column(String(500))
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    area: Mapped[Location] = relationship(lazy="joined")
