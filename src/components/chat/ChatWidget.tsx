"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
<<<<<<< HEAD
import { AnimatePresence, motion } from "framer-motion";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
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
<<<<<<< HEAD
      <AnimatePresence>
      {open && (
        <motion.section key="panel" className="chat-widget" role="dialog" aria-label="Aashiana chat assistant" style={{ transformOrigin: "bottom right" }} initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }} transition={{ duration: 0.25 }}>
=======
      {open && (
        <section className="chat-widget" role="dialog" aria-label="Aashiana chat assistant">
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          <header className="chat-widget__head">
            <div><BrandName className="chat-widget__name" /><span className="chat-widget__sub">Property assistant · demo</span></div>
            <button className="icon-btn" onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close chat"><X size={18} /></button>
          </header>
          <ChatPanel autoFocus />
<<<<<<< HEAD
        </motion.section>)}
      </AnimatePresence>
      <motion.button ref={button} className={`chat-fab ${open ? "is-open" : ""}`} whileHover={{ y: -2 }} whileTap={{ scale: 0.92 }} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close chat assistant" : "Open chat assistant"}>
        <AnimatePresence mode="wait" initial={false}><motion.span key={open ? "x" : "m"} style={{ display: "grid" }} initial={{ rotate: -80, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 80, opacity: 0 }} transition={{ duration: 0.15 }}>{open ? <X size={24} /> : <MessageCircle size={24} />}</motion.span></AnimatePresence>
      </motion.button>
=======
        </section>)}
      <button ref={button} className={`chat-fab ${open ? "is-open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close chat assistant" : "Open chat assistant"}>
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    </>
  );
}
