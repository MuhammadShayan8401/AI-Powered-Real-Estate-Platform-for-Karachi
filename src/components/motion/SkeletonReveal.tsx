"use client";
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/** Shows `skeleton` while loading, then fades it out and lets the real content rise in. Content that is ready on first paint appears with no animation. */
export function SkeletonReveal({ ready, skeleton, children }: { ready: boolean; skeleton: ReactNode; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {ready
        ? <motion.div key="content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{children}</motion.div>
        : <motion.div key="skeleton" exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>{skeleton}</motion.div>}
    </AnimatePresence>
  );
}
