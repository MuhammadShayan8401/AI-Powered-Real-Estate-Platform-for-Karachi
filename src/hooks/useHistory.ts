"use client";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS } from "@/lib/storage";
import type { HistoryEntry } from "@/types";

export function useHistory() {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(KEYS.history, []);
  const log = (e: Omit<HistoryEntry, "id" | "at">) =>
    setHistory((h) => [{ ...e, id: String(Date.now()), at: new Date().toISOString() }, ...h].slice(0, 20));
  return { history, log, clear: () => setHistory([]) };
}
