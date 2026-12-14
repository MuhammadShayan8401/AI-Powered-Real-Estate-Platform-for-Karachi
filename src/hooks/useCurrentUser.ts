"use client";
import { useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS, readJson, removeKey, writeJson } from "@/lib/storage";
import { API_ENABLED, ApiError, api, endSession, getToken, setToken, type ApiUser } from "@/lib/api";
import type { Role, UserProfile } from "@/types";

/** Backward compatible: legacy roles become "User". Admin rights never come from this record; see lib/adminSession.ts. */
export const normalizeRole = (_v?: unknown): Role => "User";

export const toProfile = (u: ApiUser): UserProfile => ({ name: u.name, email: u.email, role: "User", phone: u.phone ?? undefined });

let lastCheck = 0;
/** Backend mode: confirm the stored token is still valid (at most every 30 s) and refresh the cached profile. */
async function validateSession(): Promise<void> {
  if (!getToken("user")) { if (readJson(KEYS.user, null)) removeKey(KEYS.user); return; }
  if (Date.now() - lastCheck < 30_000) return;
  lastCheck = Date.now();
  try { writeJson(KEYS.user, toProfile(await api<ApiUser>("/api/auth/me", { who: "user" }))); }
  catch (e) { if (e instanceof ApiError && e.status === 401) { setToken("user", null); removeKey(KEYS.user); } }
}

/**
 * Session profile cached in localStorage. In backend mode it is backed by a JWT (see lib/api.ts) that the server verifies on every request;
 * in demo mode it is only a local record. `user` is null when logged out.
 */
export function useCurrentUser() {
  const [raw, setRaw, ready] = useLocalStorage<UserProfile | null>(KEYS.user, null);
  useEffect(() => { if (API_ENABLED && ready) void validateSession(); }, [ready]);
  const user: UserProfile | null = raw && typeof raw.email === "string" && typeof raw.name === "string" ? { name: raw.name, email: raw.email, role: normalizeRole(raw.role), phone: typeof raw.phone === "string" ? raw.phone : undefined } : null;
  const setUser = (u: UserProfile | null) => {
    const ok = setRaw(u);
    if (API_ENABLED && u && getToken("user")) void api("/api/users/me", { method: "PATCH", body: { name: u.name, phone: u.phone ?? "" }, who: "user" }).catch(() => undefined);
    return ok;
  };
  // Backend mode: also drop browsing/chat data so one person's activity is not left for the next user of this browser.
  const logout = () => {
<<<<<<< HEAD
    if (API_ENABLED) { endSession("user"); removeKey(KEYS.viewed); removeKey(KEYS.chat); removeKey(KEYS.toolPrice); removeKey(KEYS.toolForecast); removeKey(KEYS.toolInvest); } else setToken("user", null);
=======
    if (API_ENABLED) { endSession("user"); removeKey(KEYS.viewed); removeKey(KEYS.chat); } else setToken("user", null);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    removeKey(KEYS.user); lastCheck = 0;
  };
  return { user, ready, setUser, logout };
}
