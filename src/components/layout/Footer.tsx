import Link from "next/link";
import { IconMark, BrandName } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div><IconMark height={34} plate /><p>Karachi property decision support, with all figures based on sample data.</p></div>
        <div><h2>Tools</h2><Link href="/price-check">Price Check</Link><Link href="/location-score">Location Score</Link><Link href="/area-comparison">Compare Areas</Link><Link href="/investment">Invest</Link><Link href="/development">Development</Link><Link href="/forecast">Forecast</Link></div>
        <div><h2>Account</h2><Link href="/dashboard">Dashboard</Link><Link href="/saved-properties">Saved properties</Link><Link href="/post-property">Post an Ad</Link><Link href="/login">Login</Link><Link href="/signup">Sign up</Link></div>
      </div>
      <div className="wrap footer__legal"><span>© 2026 <BrandName /></span><Link href="/about">About</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></div>
    </footer>
  );
}
