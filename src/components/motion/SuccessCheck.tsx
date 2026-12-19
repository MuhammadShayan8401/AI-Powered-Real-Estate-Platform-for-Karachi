"use client";
import { motion } from "framer-motion";

/** Circle and tick that draw themselves. Decorative: the message beside it carries the meaning. */
export function SuccessCheck({ size = 20 }: { size?: number }) {
  return (
    <svg className="success-check" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.circle cx="12" cy="12" r="10" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: "easeOut" }} />
      <motion.path d="M7.5 12.5l3 3 6-6.5" strokeWidth="2.2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.35, ease: "easeOut" }} />
    </svg>
  );
}
