export type AreaName =
  | "DHA" | "Clifton" | "Gulshan-e-Iqbal" | "Gulistan-e-Jauhar" | "North Nazimabad"
  | "Bahria Town Karachi" | "Scheme 33" | "PECHS" | "Federal B Area" | "Saddar";

export type PropertyType = "House" | "Apartment" | "Plot";
export type ListingMode = "Buy" | "Rent";
export type SizeUnit = "sq yd" | "sq ft" | "marla" | "kanal";

/** Sample listings use numeric ids; seller-submitted demo listings use string ids that start with "u-". */
export type PropertyId = number | string;
export type Furnished = "Furnished" | "Unfurnished" | "Not applicable";
export type ListingStatus = "Draft" | "Pending Approval" | "Approved" | "Rejected" | "Sold" | "Rented";
export interface SellerInfo { name: string; phone: string; email: string }

export interface Property {
  id: PropertyId; title: string; area: AreaName; type: PropertyType; mode: ListingMode;
  price: number; beds: number; baths: number; size: number; unit: SizeUnit;
  image: string; alt: string;
  /** Present on seller-submitted demo listings only. */
  source?: "sample" | "user"; description?: string; address?: string; landmark?: string; parking?: boolean;
  furnished?: Furnished; images?: string[]; seller?: SellerInfo; status?: ListingStatus; postedAt?: string;
  /** Map pin (API listings only). */
  latitude?: number; longitude?: number;
}

/** A seller-submitted demo listing as stored in the browser (frontend simulation, not a real database record). */
export interface UserListing {
  id: string; status: ListingStatus; ownerEmail: string; createdAt: string; updatedAt: string;
  submittedAt?: string; moderatedAt?: string; rejectionReason?: string;
  title: string; description: string; mode: ListingMode; type: PropertyType; area: AreaName; address: string; landmark: string;
  price: number; size: number; unit: SizeUnit; beds: number; baths: number; parking: boolean; furnished: Furnished;
  images: string[]; seller: SellerInfo;
  /** Set when the listing comes from the API. */
  latitude?: number; longitude?: number; isSample?: boolean;
}

export const LOCATION_FACTORS = ["Accessibility", "Education", "Healthcare", "Connectivity", "Lifestyle", "Infrastructure"] as const;
export type LocationFactor = (typeof LOCATION_FACTORS)[number];

/** Illustrative area profile. Every figure is sample data, not a verified market statistic. */
export interface AreaProfile {
  name: AreaName; ratePerSqYd: number; rentPerMonth: number; growthPct: number;
  scores: Record<LocationFactor, number>; note: string;
}

export type Condition = "New" | "Good" | "Needs work";
export type Scenario = "Cautious" | "Base" | "Optimistic";
export type Verdict = "Underpriced" | "Fair price" | "Overpriced";

export interface HistoryEntry { id: string; kind: "Price check" | "Investment" | "Forecast"; summary: string; result: string; at: string }
/** One normal account type. Legacy demo roles (Buyer / Seller / Investor) are treated as "User". */
export type Role = "User" | "Admin";
export interface UserProfile { name: string; email: string; role: Role; phone?: string }
export interface ChatMessage { id: string; role: "user" | "assistant"; text: string }
