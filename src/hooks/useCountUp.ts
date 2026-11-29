"use client";
import { useEffect, useRef, useState } from "react";

export function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; obs.disconnect();
      if (reduce) { setValue(target); return; }
      let start: number | null = null;
      const step = (t: number) => { start ??= t; const p = Math.min((t - start) / 1200, 1); setValue(Math.round(target * p)); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    obs.observe(el); return () => obs.disconnect();
  }, [target]);
  return { value, ref };
}
