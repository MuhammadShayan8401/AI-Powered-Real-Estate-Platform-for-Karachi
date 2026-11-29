"use client";
import type { ReactNode } from "react";
import { OPEN_CHAT_EVENT } from "@/components/chat/ChatWidget";

/** Home "Assistant" tool card: opens the floating chat instead of linking to a separate page. */
export function OpenChatCard({ children }: { children: ReactNode }) {
  return <button type="button" className="card card--hover tool tool--button" onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT))}>{children}</button>;
}
