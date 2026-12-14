<<<<<<< HEAD
"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function ResultPanel({ title, children, empty }: { title?: string; children?: ReactNode; empty?: string }) {
  return (
    <motion.section className="card result-panel" aria-live="polite" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      {title && <div className="eyebrow">{title}</div>}
      {children ?? <p className="muted">{empty ?? "Your result appears here."}</p>}
    </motion.section>
=======
import type { ReactNode } from "react";
export function ResultPanel({ title, children, empty }: { title?: string; children?: ReactNode; empty?: string }) {
  return (
    <section className="card result-panel" aria-live="polite">
      {title && <div className="eyebrow">{title}</div>}
      {children ?? <p className="muted">{empty ?? "Your result appears here."}</p>}
    </section>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  );
}
