"use client";
import { useEffect, useState } from "react";
import { clearAdminSession, readAdminSession, type AdminSession } from "@/lib/adminSession";

export function useAdminSession() {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setAdmin(readAdminSession());
    sync(); setReady(true);
    window.addEventListener("aashiana-admin", sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener("aashiana-admin", sync); window.removeEventListener("storage", sync); };
  }, []);
  return { admin, ready, logout: clearAdminSession };
}
