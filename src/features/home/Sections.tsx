import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, Calculator, GitCompare, MapPinned, MessageCircle, Scale, Search, TrendingUp, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { TOOLS } from "@/data/site";
import { AREAS } from "@/data/areas";
import { StatCounter } from "./StatCounter";
import { BrandName } from "@/components/brand/Logo";
import { OpenChatCard } from "./OpenChatCard";

const ICONS: Record<string, LucideIcon> = { Scale, MapPinned, GitCompare, TrendingUp, Calculator, MessageCircle, Building2, Search };

export function Approach() {
  return (
    <section className="section"><div className="wrap split">
      <Reveal>
        <div className="eyebrow">Our approach</div>
        <h2 className="h2">We read Karachi’s <em>streets</em>, not just its listings.</h2>
        <p className="lead">Every verdict comes with its reasons: area rates, condition, amenities and location factors, so you can negotiate with evidence instead of instinct.</p>
        <Button href="/price-check">Try a price check <ArrowUpRight size={16} /></Button>
      </Reveal>
      <Reveal delay={120}><Image className="split__image" src="/images/dha-modern-villa.webp" alt="Modern white villa with landscaped garden at dusk" width={800} height={600} loading="eager" sizes="(max-width: 900px) 100vw, 40vw" /></Reveal>
    </div></section>
  );
}

export function Tools() {
  return (
    <section className="section section--alt"><div className="wrap">
<<<<<<< HEAD
      <Reveal><div className="eyebrow">Tools</div><h2 className="h2">Eight checks, <em>one</em> explained view</h2></Reveal>
=======
      <Reveal><div className="eyebrow">AI tools</div><h2 className="h2">Eight checks, <em>one</em> explained view</h2></Reveal>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      <div className="grid grid--tools">
        {TOOLS.map((t, i) => { const Icon = ICONS[t.icon]; return (
          <Reveal key={t.href + t.title} delay={i * 50}>
            {t.href === "#chat" ? <OpenChatCard><Icon size={24} /><h3>{t.title} <ArrowUpRight size={18} /></h3><p>{t.text}</p></OpenChatCard>
              : <Link href={t.href} className="card card--hover tool"><Icon size={24} /><h3>{t.title} <ArrowUpRight size={18} /></h3><p>{t.text}</p></Link>}
          </Reveal>); })}
      </div>
    </div></section>
  );
}

export function Neighbourhoods() {
  return (
    <section className="section"><div className="wrap">
      <Reveal><div className="eyebrow">Explore</div><h2 className="h2">Karachi, <em>neighbourhood</em> by neighbourhood</h2></Reveal>
      <div className="grid grid--areas">
        {AREAS.map((a) => (
          <Link key={a.name} className="card card--hover area-tile" href={`/location-score?area=${encodeURIComponent(a.name)}`}>
            <strong>{a.name}</strong><span>Sample: PKR {(a.ratePerSqYd / 1000).toFixed(0)}k / sq yd</span>
          </Link>
        ))}
      </div>
    </div></section>
  );
}

export function HowItWorks() {
  return (
    <section className="section section--alt"><div className="wrap split">
      <Reveal><div className="eyebrow">How it works</div><h2 className="h2">From listing to <em>verdict</em> in three steps</h2></Reveal>
      <Reveal delay={100}><ol className="steps"><li>Enter the listing: area, size, condition.</li><li><BrandName /> estimates a fair range and explains the factors.</li><li>You compare, forecast and decide.</li></ol></Reveal>
    </div></section>
  );
}

export function Stats() {
  return (
    <section className="section section--dark"><div className="wrap">
<<<<<<< HEAD
      <div className="grid grid--stats"><StatCounter to={10} label="Karachi areas covered" /><StatCounter to={8} label="Analysis modules" /><StatCounter to={6} label="Location factors" /><StatCounter to={3} label="Forecast horizons" /></div>
=======
      <div className="grid grid--stats"><StatCounter to={10} label="Karachi areas covered" /><StatCounter to={8} label="AI modules" /><StatCounter to={6} label="Location factors" /><StatCounter to={3} label="Forecast horizons" /></div>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      <p className="muted-light">Project scope figures for this demo, not user or market statistics.</p>
    </div></section>
  );
}

export function Testimonials() {
  const quotes = ["The verdict made my negotiation much easier.", "Comparing DHA and Bahria side by side saved hours.", "I finally understood why one listing cost more."];
  return (
    <section className="section"><div className="wrap">
      <Reveal><div className="eyebrow">Testimonials</div><h2 className="h2">What users <em>might</em> say</h2></Reveal>
      <div className="grid grid--quotes">{quotes.map((q, i) => <Reveal key={q} delay={i * 80}><blockquote className="card quote">“{q}”<footer>Sample testimonial · placeholder</footer></blockquote></Reveal>)}</div>
    </div></section>
  );
}

export function CallToAction() {
  return (
    <section className="section section--tight"><div className="wrap"><div className="cta">
      <h2 className="h2">Ready to price a property <em>with confidence</em>?</h2>
      <Button href="/price-check" variant="light">Run a price check</Button>
    </div></div></section>
  );
}
