from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator
from pydantic.alias_generators import to_camel

Mode = Literal["Buy", "Rent"]
PType = Literal["House", "Apartment", "Plot"]
Unit = Literal["sq ft", "sq yd", "marla", "kanal"]
Furnished = Literal["Furnished", "Unfurnished", "Not applicable"]
Status = Literal["Draft", "Pending Approval", "Approved", "Rejected", "Sold", "Rented"]


class CamelModel(BaseModel):
    """JSON uses camelCase so it matches the TypeScript types in the Next.js frontend."""
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# ---------- auth / users ----------
class RegisterIn(CamelModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str | None = Field(default=None, max_length=40)


class LoginIn(CamelModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ProfileUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=40)


class UserOut(CamelModel):
    id: int
    name: str
    email: str
    phone: str | None = None
    role: Literal["User", "Admin"]
    is_active: bool
    created_at: datetime


class TokenOut(CamelModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- areas ----------
class AreaOut(CamelModel):
    name: str
    latitude: float
    longitude: float
    rate_per_sq_yd: float | None = None
    rent_per_month: float | None = None
    growth_pct: float | None = None
    note: str = ""
    scores: dict[str, float] = Field(default_factory=dict)
    is_sample: bool = True  # illustrative until verified data replaces it


class UploadOut(CamelModel):
    url: str


class UploadIn(CamelModel):
    data_url: str = Field(max_length=5_000_000)


# ---------- properties ----------
class SellerIn(CamelModel):
    name: str = Field(default="", max_length=120)
    phone: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=255)


class PropertyIn(CamelModel):
    title: str = Field(min_length=3, max_length=160)
    description: str = Field(default="", max_length=5000)
    mode: Mode
    type: PType
    area: str
    address: str = Field(default="", max_length=255)
    landmark: str = Field(default="", max_length=160)
    price: float = Field(ge=0)  # drafts may be saved with just a title (the form sends 0); submitting requires > 0, see below
    size: float = Field(ge=0)
    unit: Unit
    beds: int = Field(default=0, ge=0, le=30)
    baths: int = Field(default=0, ge=0, le=30)
    parking: bool = False
    furnished: Furnished = "Not applicable"
    images: list[str] = Field(default_factory=list, max_length=10)
    seller: SellerIn = Field(default_factory=SellerIn)
    latitude: float | None = Field(default=None, ge=23.5, le=26.0)  # Karachi bounding box
    longitude: float | None = Field(default=None, ge=66.0, le=68.5)
    submit: bool = False  # true = send for approval, false = keep as draft

    @model_validator(mode="after")
    def _complete_when_submitting(self):
        if self.submit and (self.price <= 0 or self.size <= 0):
            raise ValueError("Price and size must be greater than 0 before a listing can be submitted for approval.")
        return self

    @field_validator("images")
    @classmethod
    def _images(cls, v: list[str]) -> list[str]:
        from .storage import decode_data_url  # local import: storage reads settings

        for src in v:
            if src.startswith("data:"):
                decode_data_url(src)  # raises ValueError -> 422 (type, size and header are checked)
            elif not (src.startswith("https://") or src.startswith("/images/") or src.startswith("/uploads/")):
                raise ValueError("Images must be https URLs, site paths or JPEG/PNG/WebP data URIs.")
        return v


class PropertyOut(CamelModel):
    id: int | str  # sample listings: number; seller listings: "u-<n>"
    title: str
    description: str
    mode: Mode
    type: PType
    area: str
    address: str
    landmark: str
    price: float
    size: float
    unit: Unit
    size_sqft: float
    beds: int
    baths: int
    parking: bool
    furnished: Furnished
    images: list[str]
    image: str
    alt: str
    seller: SellerIn
    latitude: float
    longitude: float
    status: Status
    owner_email: str
    is_sample: bool
    rejection_reason: str | None = None
    created_at: datetime
    updated_at: datetime
    submitted_at: datetime | None = None
    moderated_at: datetime | None = None


class PropertyPage(CamelModel):
    items: list[PropertyOut]
    total: int
    page: int
    page_size: int


class RejectIn(CamelModel):
    reason: str = Field(min_length=3, max_length=1000)


class AdminUserPatch(CamelModel):
    is_active: bool | None = None
    role: Literal["User", "Admin"] | None = None


class StatsOut(CamelModel):
    users: int
    properties: int
    sample_properties: int
    seller_properties: int
    pending: int
    approved: int
    rejected: int
    favorites: int


class NearbyItem(CamelModel):
    category: str
    name: str
    latitude: float
    longitude: float
    distance_m: int


class NearbyOut(CamelModel):
    latitude: float
    longitude: float
    radius_m: int
    counts: dict[str, int]
    items: list[NearbyItem]
    source: str
    available: bool


class RefreshIn(CamelModel):
    refresh_token: str = Field(min_length=20, max_length=200)


HistoryKind = Literal["Price check", "Investment", "Forecast"]


class HistoryIn(CamelModel):
    kind: HistoryKind
    summary: str = Field(max_length=300)
    result: str = Field(max_length=300)


class HistoryOut(CamelModel):
    id: str
    kind: HistoryKind
    summary: str
    result: str
    at: datetime


class DevelopmentIn(CamelModel):
    area: str
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(default="", max_length=3000)
    source_url: str = Field(max_length=500, pattern=r"^https://\S+$")  # a public source is mandatory
    verified: bool = False


class DevelopmentOut(CamelModel):
    id: int
    area: str
    title: str
    description: str
    source_url: str
    verified_at: datetime | None = None
