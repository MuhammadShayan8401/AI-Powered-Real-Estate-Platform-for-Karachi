"use client";
<<<<<<< HEAD
import { useId } from "react";
import { motion } from "framer-motion";

/** Two-or-more option switch used for the search modes (Smart Search / Filter Search). The active pill slides between options. */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; icon?: React.ReactNode }[]; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={`segmented__tab ${value === o.value ? "is-on" : ""}`} onClick={() => onChange(o.value)}>
          {value === o.value && <motion.span layoutId={`segmented-${id}`} className="segmented__pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          {o.icon}{o.label}
        </button>
=======
/** Two-or-more option switch used for the search modes (AI Smart Search / Filter Search). */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; icon?: React.ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={`segmented__tab ${value === o.value ? "is-on" : ""}`} onClick={() => onChange(o.value)}>{o.icon}{o.label}</button>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      ))}
    </div>
  );
}
