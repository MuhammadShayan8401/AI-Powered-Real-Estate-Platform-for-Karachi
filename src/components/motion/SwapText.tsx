"use client";
import { AnimatePresence, motion } from "framer-motion";

/** Label that swaps when its text changes: the old text lifts away, the new one rises in. Use for button states (Log in / Please wait). */
export function SwapText({ children }: { children: string }) {
  return (
    <span className="swap-text">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={children} initial={{ y: "70%", opacity: 0, filter: "blur(3px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: "-70%", opacity: 0, filter: "blur(3px)" }} transition={{ duration: 0.16 }}>{children}</motion.span>
      </AnimatePresence>
    </span>
  );
}
