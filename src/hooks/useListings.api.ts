"use client";
import { useCallback, useEffect, useState } from "react";
import { ApiError, LISTINGS_EVENT, api, apiToListing, getToken, toPayload, type ApiProperty, type Who } from "@/lib/api";
import type { UserListing } from "@/types";
import type { ActionResult, Actor, ListingFields, ListingScope, ListingsApi } from "./listingTypes";

/** Listings from the FastAPI backend. Ownership and admin rights are enforced by the server, not by this code. */
export function useApiListings(scope: ListingScope = "mine"): ListingsApi {
  const [listings, setListings] = useState<UserListing[]>([]);
  const [ready, setReady] = useState(false);
  const who: Who = scope === "admin" ? "admin" : "user";

  const refresh = useCallback(async () => {
    if (!getToken(who)) { setListings([]); setReady(true); return; }
    try {
      const rows = scope === "admin"
        ? await api<ApiProperty[]>("/api/admin/properties", { who, params: { sellers_only: true } })
        : await api<ApiProperty[]>("/api/properties/mine", { who });
      setListings(rows.map(apiToListing));
    } catch { /* keep what we have; the next action will surface any error */ }
    setReady(true);
  }, [scope, who]);

  useEffect(() => {
    void refresh();
    const h = () => void refresh();
    window.addEventListener(LISTINGS_EVENT, h);
    return () => window.removeEventListener(LISTINGS_EVENT, h);
  }, [refresh]);

  const run = async (fn: () => Promise<ApiProperty | void>): Promise<ActionResult> => {
    try {
      const r = await fn();
      window.dispatchEvent(new Event(LISTINGS_EVENT));
      return { ok: true, listing: r ? apiToListing(r) : undefined };
    } catch (e) { return { ok: false, error: e instanceof ApiError ? e.message : "Something went wrong, so please try again." }; }
  };

  const save = (fields: ListingFields, _a: Actor, submit: boolean, editId?: string) =>
    run(() => editId
      ? api<ApiProperty>(`/api/properties/${editId}`, { method: "PUT", body: toPayload(fields, submit), who: "user" })
      : api<ApiProperty>("/api/properties", { method: "POST", body: toPayload(fields, submit), who: "user" }));
  const remove = (id: string, actor: Actor) => run(() => api(`/api/properties/${id}`, { method: "DELETE", who: actor.role === "Admin" ? "admin" : "user" }));
  const markClosed = (id: string) => run(() => api<ApiProperty>(`/api/properties/${id}/close`, { method: "POST", who: "user" }));
  const moderate = (id: string, _a: Actor, decision: "approve" | "reject", reason?: string) =>
    run(() => api<ApiProperty>(`/api/admin/properties/${id}/${decision}`, { method: "POST", who: "admin", body: decision === "reject" ? { reason: reason?.trim() ?? "" } : undefined }));

  return { listings, ready, save, remove, markClosed, moderate };
}
