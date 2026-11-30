import type { Scenario } from "@/types";
import { getArea } from "@/data/areas";

export const SCENARIO_OFFSET: Record<Scenario, number> = { Cautious: -3, Base: 0, Optimistic: 3 };
export const HORIZONS = [1, 3, 5] as const;

/** Compound-growth scenarios from an ASSUMED annual rate. Not a trained forecasting model. */
export function projectValue(value: number, annualPct: number, years: number): number {
  return value * Math.pow(1 + annualPct / 100, years);
}
export function areaGrowth(area: string, scenario: Scenario): number {
  return Math.max(0, getArea(area).growthPct + SCENARIO_OFFSET[scenario]);
}
export function buildSeries(value: number, area: string): { years: number[]; low: number[]; base: number[]; high: number[] } {
  const years = [0, 1, 2, 3, 4, 5];
  const at = (s: Scenario) => years.map((y) => projectValue(value, areaGrowth(area, s), y));
  return { years, low: at("Cautious"), base: at("Base"), high: at("Optimistic") };
}
