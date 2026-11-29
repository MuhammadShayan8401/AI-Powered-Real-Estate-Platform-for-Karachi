"use client";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS } from "@/lib/storage";
import type { PropertyId } from "@/types";

export function useSavedProperties() {
  const [saved, setSaved, ready] = useLocalStorage<PropertyId[]>(KEYS.saved, [1, 3]);
  const list = Array.isArray(saved) ? saved.filter((x): x is PropertyId => typeof x === "number" || typeof x === "string") : [];
  const toggle = (id: PropertyId) => setSaved((s) => { const cur = Array.isArray(s) ? s : []; return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; });
  return { saved: list, toggle, isSaved: (id: PropertyId) => list.includes(id), ready };
}
