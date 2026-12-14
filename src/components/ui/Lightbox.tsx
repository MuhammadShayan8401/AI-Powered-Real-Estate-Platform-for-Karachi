"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/** Full-screen photo viewer: arrow keys and on-screen buttons to move, swipe on touch screens, Esc or backdrop click to close. */
export function Lightbox({ images, index, alt, open, onClose, onIndex }: { images: string[]; index: number; alt: string; open: boolean; onClose: () => void; onIndex: (i: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dir, setDir] = useState(1);
  const n = images.length;
  const go = useCallback((d: number) => { if (n > 1) { setDir(d); onIndex((index + d + n) % n); } }, [index, n, onIndex]);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);
  return (
    <dialog ref={ref} className="lightbox" aria-label="Photo viewer" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {open && images[index] && <div className="lightbox__stage">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div key={index} custom={dir} style={{ display: "grid", placeItems: "center", touchAction: "pan-y" }}
            variants={{ enter: (d: number) => ({ x: d * 70, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: number) => ({ x: d * -70, opacity: 0 }) }}
            initial="enter" animate="center" exit="exit" transition={{ duration: 0.28 }}
            drag={n > 1 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) go(info.offset.x < 0 ? 1 : -1); }}>
            <Image className="lightbox__img" src={images[index]} alt={`${alt} (photo ${index + 1} of ${n})`} width={1600} height={1200} sizes="96vw" draggable={false} />
          </motion.div>
        </AnimatePresence>
        <button type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label="Close photo viewer"><X size={22} /></button>
        {n > 1 && <>
          <button type="button" className="lightbox__btn lightbox__prev" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={26} /></button>
          <button type="button" className="lightbox__btn lightbox__next" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={26} /></button>
          <span className="lightbox__count" aria-live="polite">{index + 1} / {n}</span>
        </>}
      </div>}
    </dialog>
  );
}
