"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, SlidersHorizontal } from "lucide-react";
import { AREA_NAMES } from "@/data/areas";
import { Select, Input } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/forms/Segmented";

type Mode = "smart" | "filter";
const EXAMPLE = "3 bedroom apartment in Gulshan under 3 crore for buying";

export function Hero() {
  const router = useRouter();
  const layer = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("smart");
  const [sentence, setSentence] = useState("");
  const [q, setQ] = useState({ area: "", type: "", mode: "Buy", max: "" });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => { if (layer.current) layer.current.style.transform = `translateY(${Math.min(window.scrollY, 700) * 0.18}px)`; };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submitSmart = (e: FormEvent) => {
    e.preventDefault();
    const text = sentence.trim();
    router.push(text ? `/search?view=smart&q=${encodeURIComponent(text)}` : "/search?view=smart");
  };
  const submitFilter = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams({ view: "filter" });
    Object.entries(q).forEach(([k, v]) => { if (v && v !== "Any") p.set(k, v); });
    router.push(`/search?${p.toString()}`);
  };

  return (
    <section className="hero">
      <div className="hero__layer" ref={layer}>
        <Image src="/images/karachi-skyline-hero.webp" alt="Karachi coastline and skyline at sunset" fill priority sizes="100vw" />
      </div>
      <div className="hero__veil" />
      <div className="wrap hero__content">
        <div className="eyebrow">AI property valuation · Karachi</div>
        <h1>Know what a home is <em>truly</em> worth.</h1>
        <p>Check asking prices, score locations and see the outlook for Karachi neighbourhoods, explained in plain language.</p>
        <div className="search-panel">
          <Segmented<Mode> label="Search mode" value={mode} onChange={setMode} options={[{ value: "smart", label: "AI Smart Search", icon: <Sparkles size={15} aria-hidden="true" /> }, { value: "filter", label: "Filter Search", icon: <SlidersHorizontal size={15} aria-hidden="true" /> }]} />
          {mode === "smart" ? (
            <form className="search-panel__smart" onSubmit={submitSmart} aria-label="AI smart search">
              <div className="search-panel__row">
                <label className="sr-only" htmlFor="hero-query">Describe the property you are looking for</label>
                <input id="hero-query" className="control control--pill" value={sentence} onChange={(e) => setSentence(e.target.value)} placeholder="Describe the property you are looking for..." autoComplete="off" />
                <Button variant="accent"><Search size={16} /> Search</Button>
              </div>
              <p className="search-panel__example">Example: <button type="button" className="link-btn" onClick={() => setSentence(EXAMPLE)}>{EXAMPLE}</button></p>
            </form>
          ) : (
            <form className="search-bar" onSubmit={submitFilter} aria-label="Filter search">
              <Select label="Location" value={q.area || "Any area"} onChange={(e) => setQ({ ...q, area: e.target.value === "Any area" ? "" : e.target.value })} options={["Any area", ...AREA_NAMES]} />
              <Select label="Property type" value={q.type || "Any"} onChange={(e) => setQ({ ...q, type: e.target.value === "Any" ? "" : e.target.value })} options={["Any", "House", "Apartment", "Plot"]} />
              <Select label="Buy / Rent" value={q.mode} onChange={(e) => setQ({ ...q, mode: e.target.value })} options={["Buy", "Rent"]} />
              <Input label="Max budget (PKR)" inputMode="numeric" placeholder="e.g. 50000000" value={q.max} onChange={(e) => setQ({ ...q, max: e.target.value.replace(/\D/g, "") })} />
              <Button variant="accent">Search</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
