"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  );
}
