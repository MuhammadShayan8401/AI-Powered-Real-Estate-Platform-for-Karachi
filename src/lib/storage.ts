export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = window.localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}
/** Returns false when the browser refuses the write (storage full, disabled, private mode). */
export function writeJson<T>(key: string, value: T): boolean {
  try { window.localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new CustomEvent("aashiana-storage", { detail: key })); return true; } catch { return false; }
}
export function removeKey(key: string): void {
  try { window.localStorage.removeItem(key); window.dispatchEvent(new CustomEvent("aashiana-storage", { detail: key })); } catch { /* storage unavailable */ }
}
<<<<<<< HEAD
export const KEYS = { saved: "aashiana-saved", user: "aashiana-user", history: "aashiana-history", viewed: "aashiana-viewed", chat: "aashiana-chat", listings: "aashiana-listings", toolPrice: "aashiana-tool-price", toolForecast: "aashiana-tool-forecast", toolInvest: "aashiana-tool-invest" } as const;
=======
export const KEYS = { saved: "aashiana-saved", user: "aashiana-user", history: "aashiana-history", viewed: "aashiana-viewed", chat: "aashiana-chat", listings: "aashiana-listings" } as const;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
