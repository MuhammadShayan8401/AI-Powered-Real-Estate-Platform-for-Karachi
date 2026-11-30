import type { AreaProfile, AreaName } from "@/types";

// ILLUSTRATIVE SAMPLE DATA ONLY. Replace with verified, sourced data when a backend is connected.
export const AREAS: AreaProfile[] = [
  { name: "DHA", ratePerSqYd: 210000, rentPerMonth: 95000, growthPct: 9, note: "Planned residential neighbourhood.", scores: { Accessibility: 8.4, Education: 8.0, Healthcare: 8.6, Connectivity: 8.2, Lifestyle: 8.5, Infrastructure: 8.7 } },
  { name: "Clifton", ratePerSqYd: 240000, rentPerMonth: 105000, growthPct: 8, note: "Coastal, apartment-heavy area.", scores: { Accessibility: 8.6, Education: 8.1, Healthcare: 8.4, Connectivity: 8.5, Lifestyle: 9.0, Infrastructure: 8.6 } },
  { name: "Gulshan-e-Iqbal", ratePerSqYd: 120000, rentPerMonth: 58000, growthPct: 7, note: "Established mixed residential area.", scores: { Accessibility: 7.8, Education: 8.2, Healthcare: 7.6, Connectivity: 8.0, Lifestyle: 7.0, Infrastructure: 6.8 } },
  { name: "Gulistan-e-Jauhar", ratePerSqYd: 105000, rentPerMonth: 52000, growthPct: 7.5, note: "Apartment-led residential area.", scores: { Accessibility: 7.4, Education: 7.9, Healthcare: 7.2, Connectivity: 7.6, Lifestyle: 6.8, Infrastructure: 6.6 } },
  { name: "North Nazimabad", ratePerSqYd: 115000, rentPerMonth: 55000, growthPct: 6.5, note: "Long-established family neighbourhood.", scores: { Accessibility: 7.5, Education: 8.0, Healthcare: 7.5, Connectivity: 7.7, Lifestyle: 6.9, Infrastructure: 6.7 } },
  { name: "Bahria Town Karachi", ratePerSqYd: 70000, rentPerMonth: 42000, growthPct: 11, note: "Gated community on the city's outskirts.", scores: { Accessibility: 6.2, Education: 7.0, Healthcare: 6.8, Connectivity: 6.0, Lifestyle: 7.8, Infrastructure: 8.0 } },
  { name: "Scheme 33", ratePerSqYd: 60000, rentPerMonth: 38000, growthPct: 10, note: "Large developing residential zone.", scores: { Accessibility: 6.6, Education: 6.8, Healthcare: 6.4, Connectivity: 6.5, Lifestyle: 6.2, Infrastructure: 6.0 } },
  { name: "PECHS", ratePerSqYd: 165000, rentPerMonth: 78000, growthPct: 6, note: "Central, dense residential area.", scores: { Accessibility: 8.3, Education: 8.3, Healthcare: 8.1, Connectivity: 8.4, Lifestyle: 7.6, Infrastructure: 7.2 } },
  { name: "Federal B Area", ratePerSqYd: 95000, rentPerMonth: 48000, growthPct: 6, note: "Central residential and commercial mix.", scores: { Accessibility: 7.2, Education: 7.4, Healthcare: 7.3, Connectivity: 7.1, Lifestyle: 6.5, Infrastructure: 6.4 } },
  { name: "Saddar", ratePerSqYd: 140000, rentPerMonth: 70000, growthPct: 4.5, note: "Historic commercial centre.", scores: { Accessibility: 8.8, Education: 7.2, Healthcare: 7.6, Connectivity: 8.9, Lifestyle: 6.8, Infrastructure: 6.0 } },
];

export const AREA_NAMES = AREAS.map((a) => a.name);
export const getArea = (name: string): AreaProfile => AREAS.find((a) => a.name === name) ?? AREAS[0];
/** Strict lookup: returns null when no data exists for the area (never falls back to another area). */
export const findArea = (name: string): AreaProfile | null => AREAS.find((a) => a.name === name) ?? null;
export const averageScore = (a: AreaProfile): number => {
  const v = Object.values(a.scores);
  return v.reduce((s, x) => s + x, 0) / v.length;
};
export const isAreaName = (v: string | null): v is AreaName => !!v && AREA_NAMES.includes(v as AreaName);
