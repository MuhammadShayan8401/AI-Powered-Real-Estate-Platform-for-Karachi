import Link from "next/link";
import { IconMark, BrandName } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div><IconMark height={34} plate /><p>Decision support for buyers, sellers and investors in Karachi. The final decision always stays with you.</p></div>
<<<<<<< HEAD
        <div><h2>Tools</h2><Link href="/price-check">Price Check</Link><Link href="/location-score">Location Score</Link><Link href="/area-comparison">Compare Areas</Link><Link href="/investment">Invest</Link><Link href="/development">Development</Link><Link href="/forecast">Forecast</Link></div>
        <div><h2>Account</h2><Link href="/dashboard">Dashboard</Link><Link href="/saved-properties">Saved properties</Link><Link href="/post-property">Post an Ad</Link><Link href="/login">Login</Link><Link href="/signup">Sign up</Link></div>
        <div><h2>Areas</h2><span className="footer__line">DHA · Clifton · PECHS</span><span className="footer__line">Gulshan · Jauhar · Saddar</span><span className="footer__line">North Nazimabad · Scheme 33</span><span className="footer__line footer__note">All figures are sample data.</span></div>
      </div>
      <div className="wrap footer__legal">© 2026 <BrandName /> · <Link href="/about">About</Link> · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link></div>
=======
        <div><h2>AI tools</h2><Link href="/price-check">Price Check</Link><Link href="/location-score">Location Score</Link><Link href="/area-comparison">Compare Areas</Link><Link href="/investment">Invest</Link><Link href="/development">Development</Link><Link href="/forecast">Forecast</Link></div>
        <div><h2>Account</h2><Link href="/dashboard">Dashboard</Link><Link href="/saved-properties">Saved properties</Link><Link href="/post-property">Post an Ad</Link><Link href="/login">Login</Link><Link href="/signup">Sign up</Link></div>
        <div><h2>Areas</h2><span className="footer__line">DHA · Clifton · PECHS</span><span className="footer__line">Gulshan · Jauhar · Saddar</span><span className="footer__line">North Nazimabad · Scheme 33</span><span className="footer__line footer__note">All figures are sample data.</span></div>
      </div>
      <div className="wrap footer__legal">© 2026 <BrandName /> · Terms · Privacy</div>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    </footer>
  );
}
