import { ADMIN_EMAIL, isAdminLogin } from "./demoAccounts";
import { sha256Hex } from "./sha256";
import { ADMIN_SESSION_KEY as API_SESSION_KEY, API_ENABLED, ApiError, api, endSession, getToken, setToken, type ApiToken } from "./api";

/**
 * Admin session, kept separate from the normal user session. It lives in sessionStorage (cleared when the tab closes)
 * and carries a signature, so editing the normal "user" record in localStorage can never grant Admin access.
 * Frontend-only demo: a determined person who reads this code could still forge it. A backend must enforce real admin rights.
 */
export const ADMIN_SESSION_KEY = API_SESSION_KEY;
const SESSION_SALT = "aashiana-admin-session-v1";
const MAX_AGE_MS = 8 * 60 * 60 * 1000;
export interface AdminSession { email: string; name: string; issuedAt: number; sig: string }

const sign = (email: string, issuedAt: number) => sha256Hex(`${SESSION_SALT}|${email}|${issuedAt}`);
const notify = () => { try { window.dispatchEvent(new CustomEvent("aashiana-admin")); } catch { /* ignore */ } };

export function readAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  if (API_ENABLED) {
    // Backend mode: the server-issued JWT is the real credential; this record only remembers who signed in.
    try {
      const s = JSON.parse(window.sessionStorage.getItem(ADMIN_SESSION_KEY) ?? "null") as Partial<AdminSession> | null;
      if (!s || !getToken("admin") || typeof s.email !== "string" || typeof s.issuedAt !== "number" || Date.now() - s.issuedAt > MAX_AGE_MS) return null;
      return { email: s.email, name: s.name ?? "Administrator", issuedAt: s.issuedAt, sig: "api" };
    } catch { return null; }
  }
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<AdminSession>;
    if (s.email !== ADMIN_EMAIL || typeof s.issuedAt !== "number" || typeof s.sig !== "string") return null;
    if (Date.now() - s.issuedAt > MAX_AGE_MS || s.sig !== sign(s.email, s.issuedAt)) return null;
    return { email: s.email, name: "Demo Admin", issuedAt: s.issuedAt, sig: s.sig };
  } catch { return null; }
}
export const verifyAdminSession = (): boolean => readAdminSession() !== null;

/** Returns true only for the exact admin credentials. */
export function loginAdmin(email: string, password: string): boolean {
  if (!isAdminLogin(email, password)) return false;
  const issuedAt = Date.now();
  try { window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({ email: ADMIN_EMAIL, issuedAt, sig: sign(ADMIN_EMAIL, issuedAt) })); } catch { return false; }
  notify(); return true;
}
export function clearAdminSession(): void { if (API_ENABLED) endSession("admin"); else setToken("admin", null); try { window.sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch { /* ignore */ } notify(); }

/** Backend mode: sign in against POST /api/auth/admin/login. */
export async function loginAdminApi(email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await api<ApiToken>("/api/auth/admin/login", { method: "POST", body: { email: email.trim(), password } });
    setToken("admin", res.accessToken, res.refreshToken);
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({ email: res.user.email, name: res.user.name, issuedAt: Date.now() }));
    notify();
    return { ok: true };
  } catch (e) { return { ok: false, error: e instanceof ApiError ? e.message : "Could not sign in." }; }
}
