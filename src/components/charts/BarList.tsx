"use client";
import { motion } from "framer-motion";

export function BarList({ rows, format = (v: number) => String(v), max }: { rows: [string, number][]; format?: (v: number) => string; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r[1]), 1);
  return (
    <ul className="bar-list">
      {rows.map(([label, value], i) => (
        <li key={label}>
          <div className="bar-list__row"><span>{label}</span><strong>{format(value)}</strong></div>
          <div className="bar" role="img" aria-label={`${label}: ${format(value)}`}>
            <motion.i initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, (value / top) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.06 }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
