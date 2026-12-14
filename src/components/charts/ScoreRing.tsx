<<<<<<< HEAD
"use client";
import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue } from "framer-motion";

export function ScoreRing({ value, label, size = 130 }: { value: number; label?: string; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const v = useMotionValue(0);
  // The dial sweeps to its value once visible; the number in the middle is always the final value.
  useEffect(() => { if (!inView) return; const c = animate(v, value * 10, { duration: 1, ease: [0.2, 0.7, 0.2, 1] }); return () => c.stop(); }, [inView, value, v]);
  return (
    <div className="score-ring" style={{ width: size }}>
      <motion.div ref={ref} className="score-ring__dial" style={{ width: size, height: size, ["--v" as string]: v }} role="img" aria-label={`${label ?? "Score"}: ${value.toFixed(1)} out of 10`}>
        <span style={{ fontSize: size * 0.27 }}>{value.toFixed(1)}</span>
      </motion.div>
=======
export function ScoreRing({ value, label, size = 130 }: { value: number; label?: string; size?: number }) {
  return (
    <div className="score-ring" style={{ width: size }}>
      <div className="score-ring__dial" style={{ width: size, height: size, ["--v" as string]: value * 10 }} role="img" aria-label={`${label ?? "Score"}: ${value.toFixed(1)} out of 10`}>
        <span style={{ fontSize: size * 0.27 }}>{value.toFixed(1)}</span>
      </div>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      {label && <div className="score-ring__label">{label}</div>}
    </div>
  );
}
