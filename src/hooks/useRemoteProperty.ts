"use client";
import { useEffect, useState } from "react";
import { ApiError, api, apiToProperty, getToken, type ApiProperty } from "@/lib/api";
import type { Property } from "@/types";

/** One listing from the API. Pending/rejected listings are only returned to their owner or an administrator (otherwise 404). */
export function useRemoteProperty(id: string, asAdmin: boolean) {
  const [state, setState] = useState<{ property?: Property; ready: boolean; error?: string }>({ ready: false });
  useEffect(() => {
    let live = true;
    const who = asAdmin && getToken("admin") ? "admin" : getToken("user") ? "user" : null;
    api<ApiProperty>(`/api/properties/${encodeURIComponent(id)}`, { who })
      .then((p) => live && setState({ property: apiToProperty(p), ready: true }))
      .catch((e) => live && setState({ ready: true, error: e instanceof ApiError ? e.message : "Could not load the listing." }));
    return () => { live = false; };
  }, [id, asAdmin]);
  return state;
}
