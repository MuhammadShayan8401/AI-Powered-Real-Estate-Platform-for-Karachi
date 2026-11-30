"use client";
import { useEffect, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS } from "@/lib/storage";
import { API_ENABLED, api, getToken } from "@/lib/api";
import type { HistoryEntry } from "@/types";

type NewEntry = Omit<HistoryEntry, "id" | "at">;
interface HistoryApi { history: HistoryEntry[]; log: (e: NewEntry) => void; clear: () => void }

function useLocalHistory(): HistoryApi {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(KEYS.history, []);
  const log = (e: NewEntry) => setHistory((h) => [{ ...e, id: String(Date.now()), at: new Date().toISOString() }, ...h].slice(0, 20));
  return { history, log, clear: () => setHistory([]) };
}

/** Backend mode: history is stored per account (price_checks table). Guests keep it in memory only. */
function useApiHistory(): HistoryApi {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  useEffect(() => { if (getToken("user")) api<HistoryEntry[]>("/api/history", { who: "user" }).then(setHistory).catch(() => undefined); }, []);
  const log = (e: NewEntry) => {
    setHistory((h) => [{ ...e, id: String(Date.now()), at: new Date().toISOString() }, ...h].slice(0, 50));
    if (getToken("user")) api("/api/history", { method: "POST", body: e, who: "user" }).catch(() => undefined);
  };
  const clear = () => { setHistory([]); if (getToken("user")) api("/api/history", { method: "DELETE", who: "user" }).catch(() => undefined); };
  return { history, log, clear };
}

export const useHistory: () => HistoryApi = API_ENABLED ? useApiHistory : useLocalHistory;
