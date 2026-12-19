import type { AreaName, Furnished, ListingMode, ListingStatus, Property, PropertyId, PropertyType, SellerInfo, SizeUnit, UserListing } from "@/types";
import { KEYS, removeKey } from "./storage";

/**
 * Backend connection. Set NEXT_PUBLIC_API_URL (e.g. https://aashiana-api.onrender.com) to use the live FastAPI backend.
 * When it is empty the app runs in the original browser-only demo mode.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
export const API_ENABLED = API_URL.length > 0;

export const USER_TOKEN_KEY = "aashiana-token";            // localStorage (normal user)
export const USER_REFRESH_KEY = "aashiana-refresh";
export const ADMIN_TOKEN_KEY = "aashiana-admin-token";     // sessionStorage (cleared when the tab closes)
export const ADMIN_REFRESH_KEY = "aashiana-admin-refresh";
export const ADMIN_SESSION_KEY = "aashiana-admin-session";
export const LISTINGS_EVENT = "aashiana-listings-changed";
export type Who = "user" | "admin";

const area = (who: Who) => (who === "admin" ? "sessionStorage" : "localStorage");
const keys = (who: Who) => (who === "admin" ? [ADMIN_TOKEN_KEY, ADMIN_REFRESH_KEY] : [USER_TOKEN_KEY, USER_REFRESH_KEY]);
const read = (who: Who, i: 0 | 1): string | null => {
  if (typeof window === "undefined") return null;
  try { return window[area(who)].getItem(keys(who)[i]); } catch { return null; }
};
export const getToken = (who: Who): string | null => read(who, 0);
export const getRefresh = (who: Who): string | null => read(who, 1);
/** Stores the access (and refresh) token; pass null to sign out of that session. */
export function setToken(who: Who, token: string | null, refresh?: string | null): void {
  try {
    const store = window[area(who)], [a, r] = keys(who);
    if (token) store.setItem(a, token); else { store.removeItem(a); store.removeItem(r); }
    if (token && refresh) store.setItem(r, refresh);
  } catch { /* storage unavailable */ }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function detailMessage(d: unknown): string {
  if (typeof d === "string") return d;
  if (Array.isArray(d)) {
    return d.map((e: { loc?: unknown[]; msg?: string }) => {
      const field = Array.isArray(e.loc) ? e.loc.filter((x) => x !== "body").join(".") : "";
      return `${field ? `${field}: ` : ""}${e.msg ?? "Invalid value"}`;
    }).join("; ");
  }
  return "Something went wrong, so please try again.";
}

function sessionExpired(who: Who) {
  setToken(who, null);
  try {
    if (who === "admin") { window.sessionStorage.removeItem(ADMIN_SESSION_KEY); window.dispatchEvent(new CustomEvent("aashiana-admin")); }
    else removeKey(KEYS.user);
  } catch { /* ignore */ }
}

/** Revokes the refresh token on the server (best effort) and clears the local session. */
export function endSession(who: Who): void {
  const refresh = getRefresh(who);
  if (refresh) void fetch(`${API_URL}/api/auth/logout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: refresh }) }).catch(() => undefined);
  setToken(who, null);
}

// Access tokens are short-lived; on a 401 we silently swap the refresh token for a new pair (once at a time per session type).
const refreshing: Partial<Record<Who, Promise<boolean>>> = {};
async function refreshAccess(who: Who, usedAccess: string): Promise<boolean> {
  const current = getToken(who);
  if (current && current !== usedAccess) return true; // another request or tab already refreshed
  const refresh = getRefresh(who);
  if (!refresh) return false;
  refreshing[who] ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: refresh }) });
      if (!res.ok) return getRefresh(who) !== refresh; // lost a race with another tab that already rotated it
      const d = (await res.json()) as { accessToken: string; refreshToken: string };
      setToken(who, d.accessToken, d.refreshToken);
      return true;
    } catch { return false; }
  })().finally(() => { delete refreshing[who]; });
  return refreshing[who]!;
}

type Params = Record<string, string | number | boolean | string[] | undefined | null>;
export async function api<T = void>(path: string, o: { method?: string; body?: unknown; who?: Who | null; params?: Params; signal?: AbortSignal } = {}, retried = false): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(o.params ?? {})) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => qs.append(k, x)); else qs.set(k, String(v));
  }
  const headers: Record<string, string> = {};
  const token = o.who ? getToken(o.who) : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (o.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}${qs.size ? `?${qs}` : ""}`, { method: o.method ?? "GET", headers, body: o.body !== undefined ? JSON.stringify(o.body) : undefined, signal: o.signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "Cannot reach the server. It may be waking up; please try again in a moment.");
  }
  if (res.status === 204) return undefined as T;
  if (res.status === 401 && token && o.who && !retried && (await refreshAccess(o.who, token))) return api<T>(path, o, true);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && o.who) sessionExpired(o.who);
    throw new ApiError(res.status, detailMessage((data as { detail?: unknown } | null)?.detail));
  }
  return data as T;
}

// ---------- wire types (camelCase JSON from FastAPI) ----------
export interface ApiUser { id: number; name: string; email: string; phone?: string | null; role: "User" | "Admin"; isActive: boolean; createdAt: string }
export interface ApiArea { name: string; latitude: number; longitude: number }
export interface ApiToken { accessToken: string; refreshToken: string; user: ApiUser }
export interface ApiProperty {
  id: PropertyId; /* sample: number, seller listing: "u-<n>" */ title: string; description: string; mode: ListingMode; type: PropertyType; area: string; address: string; landmark: string;
  price: number; size: number; unit: string; sizeSqft: number; beds: number; baths: number; parking: boolean; furnished: Furnished;
  images: string[]; image: string; alt: string; seller: SellerInfo; latitude: number; longitude: number; status: ListingStatus;
  ownerEmail: string; isSample: boolean; rejectionReason?: string | null; createdAt: string; updatedAt: string; submittedAt?: string | null; moderatedAt?: string | null;
}
export interface ApiPage { items: ApiProperty[]; total: number; page: number; pageSize: number }
export interface ApiStats { users: number; properties: number; sampleProperties: number; sellerProperties: number; pending: number; approved: number; rejected: number; favorites: number }
export interface ApiNearby { latitude: number; longitude: number; radiusM: number; counts: Record<string, number>; items: { category: string; name: string; latitude: number; longitude: number; distanceM: number }[]; source: string; available: boolean }

/** Photos uploaded through the API are served by the API host; sample photos (/images/...) belong to the frontend. */
const UPLOADS = "/uploads/";
export const imgUrl = (u: string): string => (u.startsWith(UPLOADS) ? `${API_URL}${u}` : u);
const rawUrl = (u: string): string => (API_URL && u.startsWith(`${API_URL}${UPLOADS}`) ? u.slice(API_URL.length) : u);

export const apiToListing = (p: ApiProperty): UserListing => ({
  id: String(p.id), status: p.status, ownerEmail: p.ownerEmail, createdAt: p.createdAt, updatedAt: p.updatedAt,
  submittedAt: p.submittedAt ?? undefined, moderatedAt: p.moderatedAt ?? undefined, rejectionReason: p.rejectionReason ?? undefined,
  title: p.title, description: p.description, mode: p.mode, type: p.type, area: p.area as AreaName, address: p.address, landmark: p.landmark,
  price: p.price, size: p.size, unit: p.unit as SizeUnit, beds: p.beds, baths: p.baths, parking: p.parking, furnished: p.furnished,
  images: p.images.map(imgUrl), seller: p.seller, latitude: p.latitude, longitude: p.longitude, isSample: p.isSample,
});

export const apiToProperty = (p: ApiProperty): Property => ({
  id: p.id, title: p.title, area: p.area as AreaName, type: p.type, mode: p.mode, price: p.price, beds: p.beds, baths: p.baths,
  size: p.size, unit: p.unit as SizeUnit, image: imgUrl(p.image), alt: p.alt, source: p.isSample ? "sample" : "user", description: p.description,
  address: p.address, landmark: p.landmark, parking: p.parking, furnished: p.furnished, images: p.images.map(imgUrl), seller: p.seller,
  status: p.status, postedAt: p.submittedAt ?? p.createdAt, latitude: p.latitude, longitude: p.longitude,
});

export type ListingPayloadFields = Omit<UserListing, "id" | "status" | "ownerEmail" | "createdAt" | "updatedAt" | "submittedAt" | "moderatedAt" | "rejectionReason">;
export const toPayload = (f: ListingPayloadFields, submit: boolean) => ({
  title: f.title, description: f.description, mode: f.mode, type: f.type, area: f.area, address: f.address, landmark: f.landmark,
  price: f.price, size: f.size, unit: f.unit, beds: f.beds, baths: f.baths, parking: f.parking, furnished: f.furnished,
  images: f.images.map(rawUrl), seller: f.seller, latitude: f.latitude, longitude: f.longitude, submit,
});
