"use client";
<<<<<<< HEAD
import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Eases content in once as it scrolls into view. `delay` is in milliseconds, for staggering siblings. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={`reveal-m ${className}`} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, delay: delay / 1000 }}>{children}</motion.div>
  );
=======
import type { ReactNode } from "react";
import { useReveal } from "@/hooks/useReveal";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useReveal<HTMLDivElement>();
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
