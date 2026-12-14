"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS } from "@/lib/storage";
import { API_ENABLED, api, getToken } from "@/lib/api";
import type { PropertyId } from "@/types";

interface SavedApi { saved: PropertyId[]; toggle: (id: PropertyId) => void; isSaved: (id: PropertyId) => boolean; ready: boolean }

function useLocalSaved(): SavedApi {
  const [saved, setSaved, ready] = useLocalStorage<PropertyId[]>(KEYS.saved, [1, 3]);
  const list = Array.isArray(saved) ? saved.filter((x): x is PropertyId => typeof x === "number" || typeof x === "string") : [];
  const toggle = (id: PropertyId) => setSaved((s) => { const cur = Array.isArray(s) ? s : []; return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; });
  return { saved: list, toggle, isSaved: (id) => list.includes(id), ready };
}

// Backend mode: favourites live in the database; this tiny store shares them between all components.
const EMPTY: PropertyId[] = [];
let ids = EMPTY, loaded = false, version = 0; // version: lets a slow initial load never overwrite a newer click
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const same = (a: PropertyId, b: PropertyId) => String(a) === String(b);
async function load() {
  const v = ++version;
  if (!getToken("user")) ids = EMPTY;
  else { try { const fresh = await api<PropertyId[]>("/api/favorites/ids", { who: "user" }); if (v === version) ids = fresh; } catch { /* keep current */ } }
  loaded = true; emit();
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

function useApiSaved(): SavedApi {
  const saved = useSyncExternalStore(subscribe, () => ids, () => EMPTY);
  useEffect(() => {
    if (!loaded) void load();
    // Re-sync when someone logs in or out (the profile record changes).
    const h = (e: Event) => { if ((e as CustomEvent).detail === KEYS.user) { loaded = false; void load(); } };
    window.addEventListener("aashiana-storage", h);
    return () => window.removeEventListener("aashiana-storage", h);
  }, []);
  const toggle = (id: PropertyId) => {
    if (!getToken("user")) return;
    version++; // a click supersedes any load still in flight
    const had = ids.some((x) => same(x, id));
    ids = had ? ids.filter((x) => !same(x, id)) : [...ids, id]; emit(); // optimistic
    api(`/api/favorites/${encodeURIComponent(String(id))}`, { method: had ? "DELETE" : "PUT", who: "user" }).catch(() => { ids = had ? [...ids, id] : ids.filter((x) => !same(x, id)); emit(); });
  };
  return { saved, toggle, isSaved: (id) => saved.some((x) => same(x, id)), ready: loaded };
}

export const useSavedProperties: () => SavedApi = API_ENABLED ? useApiSaved : useLocalSaved;
