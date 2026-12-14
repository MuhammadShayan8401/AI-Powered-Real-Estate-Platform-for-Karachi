import { isEmail } from "@/lib/format";
import type { SizeUnit } from "@/types";
import { AREA_NAMES } from "@/data/areas";
import { propertyTypeNeedsRooms } from "@/lib/listings";

export interface ListingFormValues {
  title: string; description: string; mode: "Buy" | "Rent"; type: "House" | "Apartment" | "Plot";
  area: string; address: string; landmark: string; price: string; size: string; unit: SizeUnit;
  beds: string; baths: string; parking: boolean; furnished: "Furnished" | "Unfurnished" | "Not applicable";
  sellerName: string; phone: string; email: string;
}
export type ListingErrors = Partial<Record<keyof ListingFormValues | "images", string>>;

/** Accepts local formats such as 0300 1234567, +92 300 1234567 and landline numbers. */
export const isReasonablePhone = (v: string): boolean => /^(\+92|0092|0)?\d{9,10}$/.test(v.replace(/[\s\-()]/g, ""));

export function validateListing(v: ListingFormValues, imageCount: number, draft: boolean): ListingErrors {
  const e: ListingErrors = {};
  if (v.title.trim().length < 5) e.title = "Enter a title of at least 5 characters.";
  if (draft) return e; // drafts only need a title
  if (v.title.trim().length > 100) e.title = "Keep the title under 100 characters.";
  if (v.description.trim().length < 20) e.description = "Describe the property in at least 20 characters.";
  if (!AREA_NAMES.includes(v.area as never)) e.area = "Choose a Karachi area.";
  if (v.address.trim().length < 5) e.address = "Enter the address or location details.";
  const price = Number(v.price); if (!(price > 0)) e.price = "Enter a price greater than zero."; else if (!Number.isFinite(price) || price > 1e12) e.price = "Enter a realistic price.";
  const size = Number(v.size); if (!(size > 0)) e.size = "Enter a size greater than zero.";
  if (propertyTypeNeedsRooms(v.type)) {
    const beds = Number(v.beds), baths = Number(v.baths);
    if (v.beds === "" || !Number.isInteger(beds) || beds < 0 || beds > 20) e.beds = "Enter bedrooms (0 to 20).";
    if (v.baths === "" || !Number.isInteger(baths) || baths < 0 || baths > 20) e.baths = "Enter bathrooms (0 to 20).";
  }
  if (v.sellerName.trim().length < 2) e.sellerName = "Enter the seller name.";
  if (!isReasonablePhone(v.phone)) e.phone = "Enter a valid phone number, e.g. 0300 1234567 or +92 300 1234567.";
  if (!isEmail(v.email)) e.email = "Enter a valid email address.";
  if (imageCount < 1) e.images = "Add at least one property image.";
  return e;
}
