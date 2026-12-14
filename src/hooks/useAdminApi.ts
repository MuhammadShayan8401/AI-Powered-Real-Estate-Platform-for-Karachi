"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, LISTINGS_EVENT, api, type ApiProperty, type ApiStats, type ApiUser } from "@/lib/api";

/** Admin panel data from the backend (stats, users, all listings). Only call this inside the admin panel. */
export function useAdminApi() {
  const [stats, setStats] = useState<ApiStats | null>(null);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [all, setAll] = useState<ApiProperty[]>([]);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const [s, u, p] = await Promise.all([
        api<ApiStats>("/api/admin/stats", { who: "admin" }), api<ApiUser[]>("/api/admin/users", { who: "admin" }), api<ApiProperty[]>("/api/admin/properties", { who: "admin" }),
      ]);
      setStats(s); setUsers(u); setAll(p); setError("");
    } catch (e) { setError(e instanceof ApiError ? e.message : "Could not load admin data."); }
  }, []);
  useEffect(() => {
    void refresh();
    window.addEventListener(LISTINGS_EVENT, refresh as () => void);
    return () => window.removeEventListener(LISTINGS_EVENT, refresh as () => void);
  }, [refresh]);
  const setActive = async (id: number, isActive: boolean) => {
    try { await api(`/api/admin/users/${id}`, { method: "PATCH", body: { isActive }, who: "admin" }); await refresh(); return ""; }
    catch (e) { return e instanceof ApiError ? e.message : "Could not update the user."; }
  };
  const removeProperty = async (id: number | string) => {
    try { await api(`/api/properties/${id}`, { method: "DELETE", who: "admin" }); window.dispatchEvent(new Event(LISTINGS_EVENT)); return ""; }
    catch (e) { return e instanceof ApiError ? e.message : "Could not remove the listing."; }
  };
  return { stats, users, all, error, refresh, setActive, removeProperty };
}
