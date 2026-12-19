"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToast } from "@/components/providers/ToastProvider";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/saved-properties", label: "Saved properties" },
  { href: "/dashboard?tab=my-properties", label: "My properties" },
  { href: "/post-property", label: "Post an Ad" },
] as const;

/**
 * Signed-in menu in the navbar. The pill-shaped button itself grows into the menu (width, height and corner radius animate),
 * so the menu feels like the button opening rather than a separate box appearing.
 */
export function AccountMenu() {
  const pathname = usePathname();
  const { user, logout } = useCurrentUser();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    const onPointer = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onPointer);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); };
  }, [open]);
  if (!user) return null;
  const first = user.name.split(" ")[0] || "Account";
  return (
    <div ref={root} className="account nav__account">
      <span className="account__sizer" aria-hidden="true">{first}<ChevronDown size={15} /></span>
      <motion.div className="account__surface" initial={false} animate={{ width: open ? 224 : "auto", height: open ? "auto" : 36, borderRadius: open ? 22 : 99, boxShadow: open ? "0 18px 44px #24201d33" : "0 0 0 #24201d00" }} transition={{ type: "spring", stiffness: 420, damping: 38 }}>
        <button ref={trigger} type="button" className="account__trigger" aria-expanded={open} aria-controls="account-links" onClick={() => setOpen(!open)}>
          <span className="account__name">{first}</span>
          <motion.span style={{ display: "grid" }} animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={15} /></motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul id="account-links" className="account__list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ delay: 0.08 }}>
              {LINKS.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.04 }}><Link href={l.href}>{l.label}</Link></motion.li>
              ))}
              <motion.li initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + LINKS.length * 0.04 }}>
                <button type="button" onClick={() => { logout(); setOpen(false); toast({ tone: "info", title: "You are logged out" }); }}>Log out</button>
              </motion.li>
            </motion.ul>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
