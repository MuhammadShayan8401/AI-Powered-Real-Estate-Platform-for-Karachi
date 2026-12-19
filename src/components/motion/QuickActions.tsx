"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Calculator, FilePlus, Plus, Scale, X } from "lucide-react";
import { motion } from "framer-motion";
import { IconSwap } from "./IconSwap";

const ITEMS = [
  { href: "/price-check", label: "Price check", Icon: Calculator },
  { href: "/area-comparison", label: "Compare areas", Icon: Scale },
  { href: "/post-property", label: "Post an Ad", Icon: FilePlus },
] as const;
const GAP = 70;

/**
 * Round "+" button at the bottom left. Opening it makes three round shortcut buttons bud off it like drops of liquid.
 * The liquid look is an SVG "gooey" filter on a layer of plain circles; the icons sit on a separate layer so they stay sharp.
 */
export function QuickActions() {
  const pathname = usePathname();
  const gooId = `goo-${useId().replace(/:/g, "")}`;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onPointer = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onPointer);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); };
  }, [open]);
  // The post form has its own sticky action bar in this corner.
  if (pathname.startsWith("/post-property")) return null;
  const spring = (i: number) => ({ type: "spring" as const, stiffness: 260, damping: 18, delay: open ? i * 0.05 : (ITEMS.length - 1 - i) * 0.03 });
  return (
    <div ref={root} className="quick no-print">
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
        <defs><filter id={gooId}><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" /><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo" /><feComposite in="SourceGraphic" in2="goo" operator="atop" /></filter></defs>
      </svg>
      <div className="quick__goo" style={{ filter: `url(#${gooId})` }} aria-hidden="true">
        <span className="quick__blob" />
        {ITEMS.map((it, i) => <motion.span key={it.href} className="quick__blob" initial={false} animate={{ y: open ? -(i + 1) * GAP : 0 }} transition={spring(i)} />)}
      </div>
      {ITEMS.map(({ href, label, Icon }, i) => (
        <motion.div key={href} className="quick__item" initial={false} animate={{ y: open ? -(i + 1) * GAP : 0, opacity: open ? 1 : 0, scale: open ? 1 : 0.4 }} transition={spring(i)} style={{ pointerEvents: open ? "auto" : "none" }}>
          <Link href={href} className="quick__link" tabIndex={open ? 0 : -1} aria-label={label}><Icon size={20} /></Link>
          <span className="quick__label" aria-hidden="true">{label}</span>
        </motion.div>
      ))}
      <button type="button" className="quick__toggle" aria-expanded={open} aria-label={open ? "Close quick actions" : "Open quick actions"} onClick={() => setOpen(!open)}>
        <IconSwap active={open} on={<X size={24} />} off={<Plus size={24} />} />
      </button>
    </div>
  );
}
