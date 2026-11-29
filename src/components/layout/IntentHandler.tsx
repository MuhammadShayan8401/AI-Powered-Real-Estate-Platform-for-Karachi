"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import type { PropertyId } from "@/types";

export const OPEN_CONTACT_EVENT = "aashiana-open-contact";

/** Completes an action the visitor started before logging in (?intent=save|contact&pid=...), then cleans the URL. */
export function IntentHandler() {
  const params = useSearchParams(); const pathname = usePathname(); const router = useRouter();
  const { user, ready } = useCurrentUser();
  const { isSaved, toggle } = useSavedProperties();
  const [toast, setToast] = useState("");
  const intent = params.get("intent"), pid = params.get("pid");
  useEffect(() => {
    if (!intent || !pid || !ready || !user) return;
    const id: PropertyId = /^\d+$/.test(pid) ? Number(pid) : pid;
    if (intent === "save") { if (!isSaved(id)) toggle(id); setToast("Property saved to your shortlist."); }
    if (intent === "contact") setTimeout(() => window.dispatchEvent(new CustomEvent(OPEN_CONTACT_EVENT, { detail: pid })), 250);
    const rest = new URLSearchParams(params.toString()); rest.delete("intent"); rest.delete("pid");
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intent, pid, ready, user]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 4000); return () => clearTimeout(t); }, [toast]);
  return toast ? <div className="toast" role="status">{toast}</div> : null;
}
