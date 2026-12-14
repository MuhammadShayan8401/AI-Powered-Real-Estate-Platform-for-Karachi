import type { AreaName, Furnished, ListingMode, ListingStatus, Property, PropertyType, SellerInfo, SizeUnit, UserListing } from "@/types";
import { AREA_NAMES } from "@/data/areas";

export const LISTING_STATUSES: ListingStatus[] = ["Draft", "Pending Approval", "Approved", "Rejected", "Sold", "Rented"];
export const USER_ID_PREFIX = "u-";

const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => isStr(v) && (list as readonly string[]).includes(v);

/** Turns whatever is in storage into valid listings; malformed records are dropped instead of crashing the app. */
export function sanitizeListings(raw: unknown): UserListing[] {
  if (!Array.isArray(raw)) return [];
  const out: UserListing[] = [];
  const seen = new Set<string>();
  for (const r of raw as Record<string, unknown>[]) {
    if (!r || typeof r !== "object") continue;
    const s = r.seller as Record<string, unknown> | undefined;
    if (!isStr(r.id) || !r.id.startsWith(USER_ID_PREFIX) || seen.has(r.id)) continue;
    if (!oneOf(r.status, LISTING_STATUSES) || !isStr(r.ownerEmail) || !isStr(r.title) || !oneOf(r.area, AREA_NAMES)) continue;
    if (!oneOf(r.type, ["House", "Apartment", "Plot"] as const) || !oneOf(r.mode, ["Buy", "Rent"] as const) || !oneOf(r.unit, ["sq ft", "sq yd", "marla", "kanal"] as const)) continue;
    if (!isNum(r.price) || !isNum(r.size) || !s || !isStr(s.name)) continue;
    seen.add(r.id);
    out.push({
      id: r.id, status: r.status, ownerEmail: r.ownerEmail.toLowerCase(), title: r.title,
      createdAt: isStr(r.createdAt) ? r.createdAt : new Date(0).toISOString(), updatedAt: isStr(r.updatedAt) ? r.updatedAt : new Date(0).toISOString(),
      submittedAt: isStr(r.submittedAt) ? r.submittedAt : undefined, moderatedAt: isStr(r.moderatedAt) ? r.moderatedAt : undefined, rejectionReason: isStr(r.rejectionReason) ? r.rejectionReason : undefined,
      description: isStr(r.description) ? r.description : "", mode: r.mode, type: r.type, area: r.area as AreaName, address: isStr(r.address) ? r.address : "", landmark: isStr(r.landmark) ? r.landmark : "",
      price: r.price, size: r.size, unit: r.unit as SizeUnit, beds: isNum(r.beds) ? r.beds : 0, baths: isNum(r.baths) ? r.baths : 0, parking: r.parking === true,
      furnished: oneOf(r.furnished, ["Furnished", "Unfurnished", "Not applicable"] as const) ? (r.furnished as Furnished) : "Not applicable",
      images: Array.isArray(r.images) ? r.images.filter((i): i is string => isStr(i) && i.startsWith("data:image/")) : [],
      seller: { name: s.name, phone: isStr(s.phone) ? s.phone : "", email: isStr(s.email) ? s.email : "" },
    });
  }
  return out;
}

/** Collision-free id; never overlaps the numeric ids of the sample dataset. */
export function newListingId(existing: readonly { id: string }[]): string {
  let id = "";
  do { id = `${USER_ID_PREFIX}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; } while (existing.some((l) => l.id === id));
  return id;
}

export const isPublicListing = (l: UserListing): boolean => l.status === "Approved";
export const isOwner = (l: UserListing, email: string | undefined): boolean => !!email && l.ownerEmail === email.toLowerCase();

/** Same shape as sample properties so search, cards, saved and detail pages share one code path. */
export function listingToProperty(l: UserListing): Property {
  return {
    id: l.id, title: l.title, area: l.area, type: l.type, mode: l.mode, price: l.price, beds: l.beds, baths: l.baths, size: l.size, unit: l.unit,
    image: l.images[0] ?? "", alt: `${l.title} in ${l.area}`, source: "user", description: l.description, address: l.address, landmark: l.landmark,
    parking: l.parking, furnished: l.furnished, images: l.images, seller: l.seller, status: l.status, postedAt: l.submittedAt ?? l.createdAt, latitude: l.latitude, longitude: l.longitude,
  };
}

/** Which actions a seller may take, per status (admin moderation is separate). */
export const canEdit = (s: ListingStatus): boolean => s === "Draft" || s === "Pending Approval" || s === "Rejected" || s === "Approved";
export const canMarkClosed = (s: ListingStatus): boolean => s === "Approved";
export const closedStatusFor = (mode: ListingMode): ListingStatus => (mode === "Buy" ? "Sold" : "Rented");
export const propertyTypeNeedsRooms = (t: PropertyType): boolean => t !== "Plot";
export type { SellerInfo };
