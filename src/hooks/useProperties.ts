"use client";
import { useEffect, useMemo, useState } from "react";
import { PROPERTIES } from "@/data/properties";
import { API_ENABLED, LISTINGS_EVENT, api, apiToProperty, type ApiPage } from "@/lib/api";
import { isPublicListing, listingToProperty } from "@/lib/listings";
import { useLocalListings } from "./useListings.local";
import type { Property, PropertyId } from "@/types";

interface PropertiesApi { properties: Property[]; ready: boolean; find: (id: PropertyId) => Property | undefined }

/** Demo mode: untouched sample listings plus seller listings an admin approved in this browser. */
function useLocalProperties(): PropertiesApi {
  const { listings, ready } = useLocalListings();
  const properties = useMemo<Property[]>(() => [...PROPERTIES.map((p) => ({ ...p, source: "sample" as const })), ...listings.filter(isPublicListing).map(listingToProperty)], [listings]);
  return { properties, ready, find: (id) => properties.find((p) => p.id === id) };
}

// Backend mode: one shared, short-lived cache of the public (Approved) listings.
let cache: { at: number; data: Property[] } | null = null;
let inflight: Promise<Property[]> | null = null;
async function loadPublic(): Promise<Property[]> {
  if (cache && Date.now() - cache.at < 20_000) return cache.data;
  inflight ??= api<ApiPage>("/api/properties", { params: { page_size: 100 } })
    .then((r) => { cache = { at: Date.now(), data: r.items.map(apiToProperty) }; return cache.data; })
    .finally(() => { inflight = null; });
  return inflight;
}

function useApiProperties(opts?: { skip?: boolean }): PropertiesApi {
  const [properties, setProperties] = useState<Property[]>([]);
  const [ready, setReady] = useState(false);
  const skip = opts?.skip === true;
  useEffect(() => {
    if (skip) return;
    let live = true;
    const load = () => loadPublic().then((d) => { if (live) { setProperties(d); setReady(true); } }).catch(() => { if (live) setReady(true); });
    void load();
    const h = () => { cache = null; void load(); };
    window.addEventListener(LISTINGS_EVENT, h);
    return () => { live = false; window.removeEventListener(LISTINGS_EVENT, h); };
  }, [skip]);
  return { properties, ready, find: (id) => properties.find((p) => String(p.id) === String(id)) };
}

/** The one public property source. Pass { skip: true } when a screen does its own server-side search. */
export const useProperties: (opts?: { skip?: boolean }) => PropertiesApi = API_ENABLED ? useApiProperties : useLocalProperties;
