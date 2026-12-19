"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/** Cross-turns between two icons (menu and close, eye and eye-off, copy and check). */
export function IconSwap({ active, on, off }: { active: boolean; on: ReactNode; off: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={active ? "on" : "off"} className="icon-swap" initial={{ rotate: -80, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 80, scale: 0.5, opacity: 0 }} transition={{ duration: 0.16 }}>{active ? on : off}</motion.span>
    </AnimatePresence>
  );
}
