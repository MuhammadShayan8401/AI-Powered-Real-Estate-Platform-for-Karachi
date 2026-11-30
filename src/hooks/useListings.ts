"use client";
import { API_ENABLED } from "@/lib/api";
import { useApiListings } from "./useListings.api";
import { useLocalListings } from "./useListings.local";
import type { ListingScope, ListingsApi } from "./listingTypes";

export type { ActionResult, Actor, ListingFields, ListingScope, ListingsApi } from "./listingTypes";

/** Backend mode (NEXT_PUBLIC_API_URL set) or browser-only demo mode; chosen once at build time. */
export const useListings: (scope?: ListingScope) => ListingsApi = API_ENABLED ? useApiListings : useLocalListings;
