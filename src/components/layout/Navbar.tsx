"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
<<<<<<< HEAD
import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { NAV_LINKS } from "@/data/site";
import { BrandLockup } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/hooks/useCurrentUser";

const glide = { type: "spring", stiffness: 500, damping: 38 } as const;

/**
 * Floating pill navigation.
 * - Desktop: a highlight glides between links on hover or focus, and a second one marks the current page.
 * - Scrolling down tucks the bar away; scrolling up (or focusing it) brings it back. Never hidden for visitors who prefer reduced motion.
 * - Mobile: the pill grows to reveal the links, with a staggered entrance.
 */
export function Navbar() {
  const pathname = usePathname();
  const uid = useId();
  const reduce = useReducedMotion();
  const { user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const root = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const lastY = useRef(0);
  const { scrollY } = useScroll();
  const active = NAV_LINKS.find((l) => pathname.startsWith(l.href))?.href ?? null;

  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - lastY.current;
    lastY.current = y;
    setScrolled(y > 24);
    if (reduce || open) { setHidden(false); return; }
    if (y < 120 || delta < -4) setHidden(false);
    else if (delta > 4) setHidden(true);
  });

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); burger.current?.focus(); } };
    const onPointer = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    const mq = window.matchMedia("(min-width: 901px)");
    const onWide = () => { if (mq.matches) setOpen(false); };
    window.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onPointer); mq.addEventListener("change", onWide);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); mq.removeEventListener("change", onWide); };
  }, [open]);

  const account = user ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Login" };

  return (
    <motion.header className="nav" animate={{ y: hidden ? "-130%" : 0 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }} onFocusCapture={() => setHidden(false)}>
      <motion.nav ref={root} className={`nav__pill ${open ? "is-expanded" : ""}`} aria-label="Main"
        animate={{ boxShadow: scrolled ? "0 10px 30px #24201d40" : "0 0 0 #24201d00", borderRadius: open ? 26 : 99 }} transition={{ duration: 0.3 }}>
        <BrandLockup />
        <ul className="nav__links" onMouseLeave={() => setHover(null)}>
          {NAV_LINKS.map((l) => (
            <li key={l.href} onMouseEnter={() => setHover(l.href)}>
              {hover === l.href && <motion.span layoutId={`${uid}-hover`} className="nav__hover" transition={glide} />}
              {active === l.href && <motion.span layoutId={`${uid}-active`} className="nav__active" transition={glide} />}
              <Link href={l.href} aria-current={l.href === active ? "page" : undefined} onFocus={() => setHover(l.href)} onBlur={() => setHover(null)}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <Button href="/post-property" variant="accent" small className="nav__post">Post an Ad</Button>
        <Button href={account.href} variant="light" small className="nav__login">{account.label}</Button>
        <button ref={burger} className="nav__burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls={`${uid}-menu`} onClick={() => setOpen(!open)}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={open ? "x" : "m"} style={{ display: "grid" }} initial={{ rotate: -70, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 70, opacity: 0 }} transition={{ duration: 0.15 }}>{open ? <X /> : <Menu />}</motion.span>
          </AnimatePresence>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={`${uid}-menu`} key="menu" className="nav__mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
              <ul className="nav__mlinks">
                {NAV_LINKS.map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.25 }}>
                    <Link href={l.href} aria-current={l.href === active ? "page" : undefined}>{l.label}</Link>
                  </motion.li>
                ))}
              </ul>
              <div className="nav__mactions">
                <Button href="/post-property" variant="accent" small>Post an Ad</Button>
                <Button href={account.href} variant="light" small>{account.label}</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
=======
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/data/site";
import { BrandLockup } from "@/components/brand/Logo";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user } = useCurrentUser();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="nav">
      <nav className={`nav__pill ${open ? "is-open" : ""}`} aria-label="Main">
        <BrandLockup />
        <ul className="nav__links">
          {NAV_LINKS.map((l) => <li key={l.href}><Link href={l.href} aria-current={pathname.startsWith(l.href) ? "page" : undefined}>{l.label}</Link></li>)}
        </ul>
        <Link href="/post-property" className="btn btn--accent btn--sm nav__post">Post an Ad</Link>
        {user ? <Link href="/dashboard" className="btn btn--light btn--sm nav__login">Dashboard</Link> : <Link href="/login" className="btn btn--light btn--sm nav__login">Login</Link>}
        <button className="nav__burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
    </header>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  );
}
