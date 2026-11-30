export type DevCategory = "Roads" | "Transport" | "Urban expansion" | "Utilities";
export type EvidenceStatus = "Verified" | "Sourced" | "Illustrative";

export const DEV_CATEGORIES: DevCategory[] = ["Roads", "Transport", "Urban expansion", "Utilities"];

/** How much each category tends to matter to property demand in this illustrative model. */
export const CATEGORY_WEIGHT: Record<DevCategory, number> = { Roads: 0.8, Transport: 1, "Urban expansion": 0.9, Utilities: 0.6 };

export const CATEGORY_NOTES: Record<DevCategory, string> = {
  Roads: "Better road links usually shorten commutes and can raise demand for nearby homes.",
  Transport: "Mass-transit access is commonly associated with stronger rental demand near stations.",
  "Urban expansion": "New residential supply can add choice but may soften prices in the short term.",
  Utilities: "Reliable water, power and gas make an area easier to live in and to finance.",
};

/**
 * Verified and sourced project records must be added here with a citation.
 * Intentionally empty: no government or private project is listed without evidence.
 */
export interface DevProject { id: string; area: string; category: DevCategory; name: string; status: EvidenceStatus; sourceUrl: string }
export const DEV_PROJECTS: DevProject[] = [];
