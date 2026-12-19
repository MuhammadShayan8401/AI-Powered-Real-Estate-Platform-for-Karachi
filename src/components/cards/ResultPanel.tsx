"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function ResultPanel({ title, children, empty }: { title?: string; children?: ReactNode; empty?: string }) {
  return (
    <motion.section className="card result-panel" aria-live="polite" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      {title && <h2 className="h3">{title}</h2>}
      {children ?? <p className="muted">{empty ?? "Your result appears here."}</p>}
    </motion.section>
  );
}
