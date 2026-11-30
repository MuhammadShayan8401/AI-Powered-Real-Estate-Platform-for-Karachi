import type { Condition, Verdict, PropertyType } from "@/types";
import { getArea } from "@/data/areas";

export interface ValuationInput { area: string; type: PropertyType; size: number; beds: number; condition: Condition; amenities: number; asking?: number }
export interface ValuationResult { low: number; mid: number; high: number; perUnit: number; unit: "sq yd" | "sq ft"; verdict: Verdict | null; drivers: [string, number][] }

const CONDITION_FACTOR: Record<Condition, number> = { New: 1.08, Good: 1, "Needs work": 0.88 };

/**
 * Transparent rule-based estimate from SAMPLE area rates. This is NOT a trained model;
 * a backend model (e.g. XGBoost) would replace this function behind the same signature.
 */
export function estimateValue(i: ValuationInput): ValuationResult {
  const a = getArea(i.area);
  const apartment = i.type === "Apartment";
  const base = apartment ? (a.ratePerSqYd / 9) * 1.1 : a.ratePerSqYd;
  const cond = CONDITION_FACTOR[i.condition];
  const extras = 1 + i.amenities * 0.015 + (i.type === "House" ? Math.max(0, i.beds - 3) * 0.02 : 0);
  const perUnit = base * cond * extras;
  const mid = perUnit * i.size;
  const low = mid * 0.91, high = mid * 1.09;
  let verdict: Verdict | null = null;
  if (i.asking && i.asking > 0) verdict = i.asking < low ? "Underpriced" : i.asking > high ? "Overpriced" : "Fair price";
  return { low, mid, high, perUnit, unit: apartment ? "sq ft" : "sq yd", verdict,
    drivers: [["Area base rate", base], [`Condition (${i.condition})`, Math.abs(base * (cond - 1))], ["Amenities and bedrooms", Math.abs(base * (extras - 1))]] };
}
