import type { Property, SizeUnit } from "@/types";

// ILLUSTRATIVE SAMPLE LISTINGS. Photographs are supplied by the project owner; prices are invented examples.
export const PROPERTIES: Property[] = [
  { id: 1, title: "Modern 500 sq yd villa", area: "DHA", type: "House", mode: "Buy", price: 185000000, beds: 5, baths: 6, size: 500, unit: "sq yd", image: "/images/dha-modern-villa.webp", alt: "Modern white villa with landscaped garden at dusk" },
  { id: 2, title: "High-rise 3-bed apartment", area: "Clifton", type: "Apartment", mode: "Buy", price: 62000000, beds: 3, baths: 3, size: 2100, unit: "sq ft", image: "/images/clifton-residential-towers.webp", alt: "White residential towers above a commercial podium" },
  { id: 3, title: "Family apartment, tree-lined street", area: "Gulshan-e-Iqbal", type: "Apartment", mode: "Buy", price: 24000000, beds: 3, baths: 3, size: 1650, unit: "sq ft", image: "/images/gulshan-apartment-street.webp", alt: "Apartment blocks along a paved residential street" },
  { id: 4, title: "Two-storey family house", area: "North Nazimabad", type: "House", mode: "Rent", price: 120000, beds: 4, baths: 3, size: 240, unit: "sq yd", image: "/images/north-nazimabad-house.webp", alt: "Two-storey house with a gated front lawn" },
  { id: 5, title: "Residential plot near villa lanes", area: "Bahria Town Karachi", type: "Plot", mode: "Buy", price: 14500000, beds: 0, baths: 0, size: 250, unit: "sq yd", image: "/images/bahria-town-villas-street.webp", alt: "Wide street lined with palm trees and villas" },
  { id: 6, title: "Corner building, 2nd floor", area: "PECHS", type: "Apartment", mode: "Buy", price: 38000000, beds: 3, baths: 2, size: 1400, unit: "sq ft", image: "/images/pechs-corner-building.webp", alt: "Three-storey corner residential building at sunset" },
  { id: 7, title: "New-build 2-bed apartment", area: "Gulistan-e-Jauhar", type: "Apartment", mode: "Rent", price: 65000, beds: 2, baths: 2, size: 1100, unit: "sq ft", image: "/images/gulistan-jauhar-apartment-tower.webp", alt: "Recently built apartment tower beside a main road" },
];

export const getProperty = (id: number): Property | undefined => PROPERTIES.find((p) => p.id === id);
/** Karachi conventions: 1 sq yd = 9 sq ft, 1 marla = 272.25 sq ft, 1 kanal = 20 marla. */
export const SQFT_PER_UNIT: Record<SizeUnit, number> = { "sq ft": 1, "sq yd": 9, marla: 272.25, kanal: 5445 };
export const SIZE_UNITS = Object.keys(SQFT_PER_UNIT) as SizeUnit[];
export const sqFtEquivalent = (p: Property): number => p.size * (SQFT_PER_UNIT[p.unit] ?? 1);
