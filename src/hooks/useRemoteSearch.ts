"use client";
import { useEffect, useState } from "react";
import { ApiError, api, apiToProperty, type ApiPage } from "@/lib/api";
import type { Property } from "@/types";

export type SearchParams = Record<string, string | number | boolean | undefined>;

/** Server-side multi-filter search (GET /api/properties), debounced and cancellable. */
export function useRemoteSearch(params: SearchParams, enabled: boolean) {
  const [state, setState] = useState<{ items: Property[]; total: number; loading: boolean; error: string }>({ items: [], total: 0, loading: enabled, error: "" });
  const key = JSON.stringify(params);
  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true }));
    const t = setTimeout(async () => {
      try {
        const page = await api<ApiPage>("/api/properties", { params: JSON.parse(key) as SearchParams, signal: ctrl.signal });
        setState({ items: page.items.map(apiToProperty), total: page.total, loading: false, error: "" });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setState((s) => ({ ...s, loading: false, error: e instanceof ApiError ? e.message : "Search failed." }));
      }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [key, enabled]);
  return state;
}
