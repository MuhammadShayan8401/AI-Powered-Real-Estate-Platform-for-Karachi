"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Digits pop in one after another (spring scale). Re-pops whenever the value changes. Screen readers get the plain text. */
export function PopNumber({ value, className = "" }: { value: string | number; className?: string }) {
  const reduce = useReducedMotion();
  const text = String(value);
  if (reduce) return <span className={className}>{text}</span>;
  let order = 0;
  return (
    <span className={`pop-number ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((ch, i) => /\d/.test(ch)
          ? <motion.span key={`${text}-${i}`} className="pop-digit" initial={{ opacity: 0, scale: 0.4, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.05 * order++ }}>{ch}</motion.span>
          : <span key={`${text}-${i}`}>{ch}</span>)}
      </span>
    </span>
  );
}
