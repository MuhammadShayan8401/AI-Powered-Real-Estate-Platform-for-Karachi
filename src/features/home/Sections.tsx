import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { TOOLS } from "@/data/site";
import { AREAS } from "@/data/areas";
import { OpenChatCard } from "./OpenChatCard";
import { LearnMore } from "@/components/motion/LearnMore";

export function Approach() {
  return (
    <section className="section"><div className="wrap split">
      <div>
        <h2 className="h2">We read Karachi’s streets, not just its listings.</h2>
        <p className="lead">Every verdict comes with its reasons, so you can negotiate with evidence.</p>
        <Button href="/price-check">Try a price check</Button>
      </div>
      <div><Image className="split__image" src="/images/dha-modern-villa.webp" alt="Modern white villa with landscaped garden at dusk" width={800} height={600} loading="eager" sizes="(max-width: 900px) 100vw, 40vw" /></div>
    </div></section>
  );
}

export function Tools() {
  return (
    <section className="section section--alt"><div className="wrap">
      <h2 className="h2">Eight checks in one explained view</h2>
      <div className="plain-grid">
        {TOOLS.map((t) => t.href === "#chat"
          ? <OpenChatCard key={t.title}><h3>{t.title}</h3><p>{t.text}</p><LearnMore /></OpenChatCard>
          : <Link key={t.href + t.title} href={t.href} className="plain-item"><h3>{t.title}</h3><p>{t.text}</p><LearnMore /></Link>)}
      </div>
    </div></section>
  );
}

export function Neighbourhoods() {
  return (
    <section className="section"><div className="wrap">
      <h2 className="h2">Karachi, neighbourhood by neighbourhood</h2>
      <div className="hood-list">
        {AREAS.map((a) => <Link key={a.name} href={`/location-score?area=${encodeURIComponent(a.name)}`}>{a.name}</Link>)}
      </div>
    </div></section>
  );
}

export function HowItWorks() {
  return (
    <section className="section section--alt"><div className="wrap split">
      <h2 className="h2">From listing to verdict</h2>
      <p className="lead">Enter the listing details, get a fair range with reasons, then compare, forecast and decide.</p>
    </div></section>
  );
}

export function CallToAction() {
  return (
    <section className="section section--tight"><div className="wrap"><div className="cta">
      <h2 className="h2">Ready to price a property with confidence?</h2>
      <Button href="/price-check" variant="light">Run a price check</Button>
    </div></div></section>
  );
}
