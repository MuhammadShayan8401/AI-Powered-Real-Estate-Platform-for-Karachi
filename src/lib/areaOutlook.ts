import { findArea } from "@/data/areas";
import { DEV_PROJECTS } from "@/data/development";
import { buildSeries, areaGrowth } from "@/lib/forecast";
import type { AreaProfile, LocationFactor } from "@/types";

export interface AreaOutlookData {
  profile: AreaProfile; ratePerSqYd: number; growthBase: number;
  horizons: { years: number; low: number; base: number; high: number }[];
  series: ReturnType<typeof buildSeries>;
  factors: [LocationFactor, number][];
  projects: typeof DEV_PROJECTS;
}

/** Built from the same sample data and forecast maths as the Forecast tool. Returns null if the area has no data. */
export function getAreaOutlook(area: string): AreaOutlookData | null {
  const profile = findArea(area);
  if (!profile) return null;
  const rate = profile.ratePerSqYd;
  const series = buildSeries(rate, area);
  return {
    profile, ratePerSqYd: rate, growthBase: areaGrowth(area, "Base"), series,
    horizons: [1, 3, 5].map((y) => ({ years: y, low: series.low[y], base: series.base[y], high: series.high[y] })),
    factors: (["Infrastructure", "Connectivity", "Accessibility", "Lifestyle"] as LocationFactor[]).map((f) => [f, profile.scores[f]] as [LocationFactor, number]),
    projects: DEV_PROJECTS.filter((p) => p.area === area),
  };
}
