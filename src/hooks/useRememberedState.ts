"use client";
import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";

/** Form state that is remembered in this browser, so a returning visitor finds the tool as they left it. Stored values are merged over the defaults. */
export function useRememberedState<T extends object>(key: string, defaults: T): [T, (v: T | ((p: T) => T)) => void] {
  const [stored, setStored] = useLocalStorage<Partial<T>>(key, {});
  const value = useMemo(() => ({ ...defaults, ...(stored && typeof stored === "object" ? stored : {}) }) as T,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stored]);
  const set = useCallback((v: T | ((p: T) => T)) => { setStored(typeof v === "function" ? (v as (p: T) => T)(value) : v); }, [setStored, value]);
  return [value, set];
}
