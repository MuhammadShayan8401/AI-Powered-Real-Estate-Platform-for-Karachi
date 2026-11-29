"use client";
import { useMemo } from "react";
import { PROPERTIES } from "@/data/properties";
import { isPublicListing, listingToProperty } from "@/lib/listings";
import { useListings } from "./useListings";
import type { Property, PropertyId } from "@/types";

/**
 * The one public property source: untouched sample listings plus seller listings that an admin approved.
 * Pending, rejected, draft, sold, rented and deleted listings never appear here.
 */
export function useProperties() {
  const { listings, ready } = useListings();
  const properties = useMemo<Property[]>(() => [...PROPERTIES.map((p) => ({ ...p, source: "sample" as const })), ...listings.filter(isPublicListing).map(listingToProperty)], [listings]);
  const find = (id: PropertyId): Property | undefined => properties.find((p) => p.id === id);
  return { properties, ready, find };
}
