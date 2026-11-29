"use client";
import { useCallback, useEffect, useState } from "react";
import { readJson, writeJson } from "@/lib/storage";

/** localStorage-backed state that is hydration-safe and syncs across components on the same page. */
export function useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => boolean, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(readJson<T>(key, initial)); setReady(true);
    const onChange = (e: Event) => { if ((e as CustomEvent).detail === key) setValue(readJson<T>(key, initial)); };
    const onStorage = (e: StorageEvent) => { if (e.key === key) setValue(readJson<T>(key, initial)); };
    window.addEventListener("aashiana-storage", onChange);
    window.addEventListener("storage", onStorage); // other tabs of the same browser
    return () => { window.removeEventListener("aashiana-storage", onChange); window.removeEventListener("storage", onStorage); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback((v: T | ((p: T) => T)) => {
    const next = typeof v === "function" ? (v as (p: T) => T)(readJson<T>(key, initial)) : v;
    return writeJson(key, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [value, set, ready];
}
