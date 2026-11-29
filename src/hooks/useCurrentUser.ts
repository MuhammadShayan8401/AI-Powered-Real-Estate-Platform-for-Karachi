"use client";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS, removeKey } from "@/lib/storage";
import type { Role, UserProfile } from "@/types";

/** Backward compatible: legacy roles become "User". Admin rights never come from this record; see lib/adminSession.ts. */
export const normalizeRole = (_v?: unknown): Role => "User";

/** Demo session: a profile in localStorage (no password is ever stored). `user` is null when logged out. */
export function useCurrentUser() {
  const [raw, setUser, ready] = useLocalStorage<UserProfile | null>(KEYS.user, null);
  const user: UserProfile | null = raw && typeof raw.email === "string" && typeof raw.name === "string" ? { name: raw.name, email: raw.email, role: normalizeRole(raw.role), phone: typeof raw.phone === "string" ? raw.phone : undefined } : null;
  return { user, ready, setUser, logout: () => removeKey(KEYS.user) };
}
