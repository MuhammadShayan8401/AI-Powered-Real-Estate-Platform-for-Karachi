"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { BrandName } from "@/components/brand/Logo";
import { ChatPanel } from "./ChatPanel";

export const OPEN_CHAT_EVENT = "aashiana-open-chat";

/** Floating chatbot available on every public page. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen); window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener(OPEN_CHAT_EVENT, onOpen); window.removeEventListener("keydown", onKey); };
  }, []);
  return (
    <>
      {open && (
        <section className="chat-widget" role="dialog" aria-label="Aashiana chat assistant">
          <header className="chat-widget__head">
            <div><BrandName className="chat-widget__name" /><span className="chat-widget__sub">Property assistant · demo</span></div>
            <button className="icon-btn" onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close chat"><X size={18} /></button>
          </header>
          <ChatPanel autoFocus />
        </section>)}
      <button ref={button} className={`chat-fab ${open ? "is-open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close chat assistant" : "Open chat assistant"}>
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
