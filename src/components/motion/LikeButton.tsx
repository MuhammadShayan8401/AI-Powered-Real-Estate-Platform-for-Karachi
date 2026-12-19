"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";

const DOTS = Array.from({ length: 8 }, (_, i) => i * 45);

/** Heart toggle: pops when liked, with a ring and a small burst of dots. Unliking just empties the heart. */
export function LikeButton({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  const was = useRef(on);
  const [burst, setBurst] = useState(0);
  useEffect(() => { if (on && !was.current) setBurst((n) => n + 1); was.current = on; }, [on]);
  return (
    <motion.button type="button" className="heart" aria-pressed={on} aria-label={label} onClick={onClick} whileTap={{ scale: 0.86 }}>
      <motion.span className="heart__icon" key={on ? "on" : "off"} initial={on ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
        <Heart size={20} fill={on ? "currentColor" : "none"} />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && on && (
          <span key={burst} className="heart__burst" aria-hidden="true">
            <motion.i className="heart__ring" initial={{ scale: 0.5, opacity: 0.6 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.5 }} />
            {DOTS.map((deg) => (
              <motion.i key={deg} className="heart__dot" style={{ background: deg % 90 ? "var(--espresso)" : "var(--terracotta)" }} initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ x: Math.cos((deg * Math.PI) / 180) * 24, y: Math.sin((deg * Math.PI) / 180) * 24, scale: 0, opacity: 0 }} transition={{ duration: 0.55, ease: "easeOut" }} />
            ))}
          </span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
