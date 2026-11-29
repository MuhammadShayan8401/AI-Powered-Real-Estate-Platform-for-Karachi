import type { AreaName, ListingMode, PropertyType } from "@/types";

/**
 * Rule-based natural-language query parser (deterministic, no AI model).
 * It only reports what the sentence actually says; anything missing or ambiguous stays unrestricted.
 * `interpretQuery` is the single entry point, so a real AI service can replace it later without touching the UI.
 */
export interface ParsedQuery {
  original: string;
  area?: AreaName; type?: PropertyType; mode?: ListingMode;
  minPrice?: number; maxPrice?: number; beds?: number;
  /** "At least" size, stored in the unit the user typed. */
  minSize?: { value: number; unit: "sq ft" | "sq yd" };
  keywords: string[];
  /** Plain-language notes about anything that was ambiguous and therefore NOT applied. */
  notes: string[];
}

const AREA_ALIASES: [AreaName, string[]][] = [
  ["Gulistan-e-Jauhar", ["gulistan-e-jauhar", "gulistan e jauhar", "gulistan-i-jauhar", "gulistan", "jauhar"]],
  ["Gulshan-e-Iqbal", ["gulshan-e-iqbal", "gulshan e iqbal", "gulshan-i-iqbal", "gulshan iqbal", "gulshan"]],
  ["North Nazimabad", ["north nazimabad", "nazimabad"]],
  ["Bahria Town Karachi", ["bahria town karachi", "bahria town", "bahria"]],
  ["Federal B Area", ["federal b area", "federal b", "f.b. area", "fb area"]],
  ["Scheme 33", ["scheme 33", "scheme-33", "scheme33"]],
  ["DHA", ["dha karachi", "defence housing authority", "defense housing authority", "dha", "defence", "defense"]],
  ["Clifton", ["clifton"]],
  ["PECHS", ["pechs", "p.e.c.h.s"]],
  ["Saddar", ["saddar"]],
];
const TYPE_ALIASES: [PropertyType, string[]][] = [
  ["Apartment", ["apartments", "apartment", "flats", "flat"]],
  ["House", ["houses", "house", "bungalows", "bungalow", "villas", "villa", "homes", "home"]],
  ["Plot", ["plots", "plot", "land"]],
];
const MODE_ALIASES: [ListingMode, string[]][] = [
  ["Buy", ["for sale", "to buy", "buying", "buy", "purchase", "purchasing", "sale"]],
  ["Rent", ["for rent", "on rent", "to rent", "renting", "rental", "rent", "lease"]],
];
const STOPWORDS = new Set("a an the i me my we need want find show looking look for in on at near around of to with and or please can you any some that has have is are be it this get give list search properties property residential karachi pakistan pkr rs rupees rupee under below over above between from than less more least most maximum minimum min max up upto budget price priced cost costing within not only just also available which who where what something nice good great best looking".split(" "));
const WORD_NUMBERS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10" };
const UNIT_MULT: Record<string, number> = { crore: 1e7, crores: 1e7, cr: 1e7, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, million: 1e6, millions: 1e6, mn: 1e6, thousand: 1e3, k: 1e3 };
const UNIT = "crores?|cr|lakhs?|lacs?|millions?|mn|thousand|k";
const NUM = "\\d+(?:\\.\\d+)?";
const PFX = "(?:pkr\\s*)?";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toAmount = (num: string, unit?: string): number => parseFloat(num) * (unit ? UNIT_MULT[unit] ?? 1 : 1);
/** A bare number such as "30" is not a price; "3000000" or "80000" is. */
const plausiblePkr = (n: number, unit?: string) => !!unit || n >= 1000;
export const formatAmount = (n: number): string => (n >= 1e7 ? `${+(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `${+(n / 1e5).toFixed(2)} lakh` : n.toLocaleString("en-PK"));

function findAlias<T extends string>(text: string, table: [T, string[]][]): { hits: T[]; text: string } {
  const hits: T[] = [];
  let rest = text;
  for (const [value, aliases] of table) {
    for (const alias of aliases) {
      const re = new RegExp(`(?<![a-z0-9])${esc(alias)}(?![a-z0-9])`, "g");
      if (re.test(rest)) { if (!hits.includes(value)) hits.push(value); rest = rest.replace(re, " "); }
    }
  }
  return { hits, text: rest };
}

export function parseSearchQuery(input: string): ParsedQuery {
  const out: ParsedQuery = { original: input, keywords: [], notes: [] };
  let t = ` ${input.toLowerCase()} `;
  t = t.replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/\b(?:rs\.?|₨|rupees?)\s*/g, "pkr ").replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)(?=\s*\+?\s*(?:-\s*)?(?:bed|br\b|bhk))/g, (m) => WORD_NUMBERS[m]);

  // Bedrooms ("3 bedroom", "at least 4 beds", "3+ bed", "2 bhk"); the stored filter means "this many or more".
  const bed = t.match(new RegExp(`(?:at least|minimum|min|atleast)?\\s*(\\d{1,2})\\s*\\+?\\s*(?:-\\s*)?(?:bedrooms?|beds?|br|bhk)\\b`));
  if (bed) { out.beds = parseInt(bed[1], 10); t = t.replace(bed[0], " "); }

  // Size: only applied with an "at least"-style qualifier; sq ft and sq yd only (marla/kanal differ by region).
  const size = t.match(new RegExp(`(at least|minimum|min|over|above|larger than|bigger than|more than)?\\s*(${NUM})\\s*(sq\\.?\\s?ft|sqft|square\\s(?:feet|foot)|sq\\.?\\s?yds?|sqyds?|square\\s?yards?|sq\\.?\\s?yards?|yards?|gaz|marlas?|kanals?)\\b`));
  if (size) {
    const unitRaw = size[3].replace(/\s|\./g, "");
    const unit = /ft|feet|foot/.test(unitRaw) ? "sq ft" : /yd|yard|gaz/.test(unitRaw) ? "sq yd" : null;
    if (!unit) out.notes.push(`“${size[2]} ${size[3]}” was not applied because marla and kanal sizes vary by region. Enter the size in sq ft or sq yd.`);
    else if (size[1]) out.minSize = { value: parseFloat(size[2]), unit };
    else out.notes.push(`Size “${size[2]} ${unit}” was mentioned without “at least”, so no size filter was applied.`);
    t = t.replace(size[0], " ");
  }

  // Price. Ranges first, then qualified single values, then approximate or bare amounts (never applied).
  const range = t.match(new RegExp(`(?:between|from)?\\s*${PFX}(${NUM})\\s*(${UNIT})?\\s*(?:and|to|-|–)\\s*${PFX}(${NUM})\\s*(${UNIT})`));
  if (range) {
    const u2 = range[4], u1 = range[2] ?? u2;
    const a = toAmount(range[1], u1), b = toAmount(range[3], u2);
    if (plausiblePkr(a, u1) && plausiblePkr(b, u2)) { out.minPrice = Math.min(a, b); out.maxPrice = Math.max(a, b); t = t.replace(range[0], " "); }
  }
  if (out.maxPrice === undefined) {
    const mx = t.match(new RegExp(`(under|below|less than|upto|up to|maximum|max|within|at most|not more than|no more than|cheaper than)\\s*${PFX}(${NUM})\\s*(${UNIT})?`));
    if (mx) { const v = toAmount(mx[2], mx[3]); if (plausiblePkr(v, mx[3])) out.maxPrice = v; else out.notes.push(`“${mx[0].trim()}” was not applied because the amount has no unit (use crore, lakh or a full PKR figure).`); t = t.replace(mx[0], " "); }
  }
  if (out.minPrice === undefined) {
    const mn = t.match(new RegExp(`(over|above|more than|at least|atleast|minimum|min|starting from|starting at|greater than|from)\\s*${PFX}(${NUM})\\s*(${UNIT})?`));
    if (mn) { const v = toAmount(mn[2], mn[3]); if (plausiblePkr(v, mn[3])) out.minPrice = v; else out.notes.push(`“${mn[0].trim()}” was not applied because the amount has no unit (use crore, lakh or a full PKR figure).`); t = t.replace(mn[0], " "); }
  }
  const approx = t.match(new RegExp(`(around|about|approximately|approx\\.?|roughly|nearly)\\s*${PFX}(${NUM})\\s*(${UNIT})?`));
  if (approx) { out.notes.push(`“${approx[0].trim()}” is approximate, so no exact budget was applied. Use “under” or “between” to set one.`); t = t.replace(approx[0], " "); }
  const bare = t.match(new RegExp(`${PFX}(${NUM})\\s*(${UNIT})\\b`));
  if (bare) { out.notes.push(`A budget of ${formatAmount(toAmount(bare[1], bare[2]))} was mentioned without “under”, “over” or “between”, so no price filter was applied.`); t = t.replace(bare[0], " "); }

  // Area, type, purpose: only set when exactly one distinct value is mentioned.
  const area = findAlias(t, AREA_ALIASES); t = area.text;
  if (area.hits.length === 1) out.area = area.hits[0]; else if (area.hits.length > 1) out.notes.push(`More than one area was mentioned (${area.hits.join(", ")}), so location was left open.`);
  const type = findAlias(t, TYPE_ALIASES); t = type.text;
  if (type.hits.length === 1) out.type = type.hits[0]; else if (type.hits.length > 1) out.notes.push(`More than one property type was mentioned (${type.hits.join(", ")}), so property type was left open.`);
  const mode = findAlias(t, MODE_ALIASES); t = mode.text;
  if (mode.hits.length === 1) out.mode = mode.hits[0]; else if (mode.hits.length > 1) out.notes.push("Both buying and renting were mentioned, so purpose was left open.");

  // Whatever is left and meaningful becomes keywords for matching titles and descriptions.
  out.keywords = Array.from(new Set(t.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w) && !(w in UNIT_MULT) && w !== "pkr")));
  return out;
}

/** Single seam for a future AI service: swap the body for an API call that returns a ParsedQuery. */
export async function interpretQuery(query: string): Promise<ParsedQuery> {
  return parseSearchQuery(query);
}

export interface Understood { label: string; value: string }
export function describeParsed(p: ParsedQuery): Understood[] {
  const rows: Understood[] = [];
  if (p.area) rows.push({ label: "Location", value: p.area });
  if (p.type) rows.push({ label: "Property", value: p.type });
  if (p.beds !== undefined) rows.push({ label: "Bedrooms", value: `${p.beds}+` });
  if (p.minPrice !== undefined && p.maxPrice !== undefined) rows.push({ label: "Budget", value: `PKR ${formatAmount(p.minPrice)} to PKR ${formatAmount(p.maxPrice)}` });
  else if (p.maxPrice !== undefined) rows.push({ label: "Budget", value: `Up to PKR ${formatAmount(p.maxPrice)}` });
  else if (p.minPrice !== undefined) rows.push({ label: "Budget", value: `From PKR ${formatAmount(p.minPrice)}` });
  if (p.mode) rows.push({ label: "Purpose", value: p.mode });
  if (p.minSize) rows.push({ label: "Size", value: `At least ${p.minSize.value.toLocaleString()} ${p.minSize.unit}` });
  if (p.keywords.length) rows.push({ label: "Keywords", value: p.keywords.join(", ") });
  return rows;
}

/** Sentence built only from the filters that were actually extracted. */
export function explainMatch(p: ParsedQuery): string {
  const parts: string[] = [];
  if (p.area) parts.push("location"); if (p.type) parts.push("property type"); if (p.mode) parts.push("purpose");
  if (p.minPrice !== undefined || p.maxPrice !== undefined) parts.push("budget");
  if (p.beds !== undefined) parts.push("bedroom"); if (p.minSize) parts.push("size"); if (p.keywords.length) parts.push("keyword");
  if (!parts.length) return "No filters could be extracted from this sentence, so all listings are shown. Try adding an area, property type, budget or number of bedrooms.";
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `Showing properties matching your ${list} requirements.`;
}
