"use client";
import Image from "next/image";
<<<<<<< HEAD
import { useState, type FormEvent } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
=======
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, SlidersHorizontal } from "lucide-react";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { AREA_NAMES } from "@/data/areas";
import { Select, Input } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/forms/Segmented";

type Mode = "smart" | "filter";
const EXAMPLE = "3 bedroom apartment in Gulshan under 3 crore for buying";

export function Hero() {
  const router = useRouter();
<<<<<<< HEAD
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const layerY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 126]);
=======
  const layer = useRef<HTMLDivElement>(null);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const [mode, setMode] = useState<Mode>("smart");
  const [sentence, setSentence] = useState("");
  const [q, setQ] = useState({ area: "", type: "", mode: "Buy", max: "" });

<<<<<<< HEAD
=======
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => { if (layer.current) layer.current.style.transform = `translateY(${Math.min(window.scrollY, 700) * 0.18}px)`; };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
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
<<<<<<< HEAD
      <motion.div className="hero__layer" style={{ y: layerY }}>
        <Image src="/images/karachi-skyline-hero.webp" alt="Karachi coastline and skyline at sunset" fill priority sizes="100vw" />
      </motion.div>
      <div className="hero__veil" />
      <motion.div className="wrap hero__content" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}>
        <motion.div className="eyebrow" variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>Property valuation · Karachi</motion.div>
        <motion.h1 variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>Know what a home is <em>truly</em> worth.</motion.h1>
        <motion.p variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>Check asking prices, score locations and see the outlook for Karachi neighbourhoods, explained in plain language.</motion.p>
        <motion.div className="search-panel" variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>
          <Segmented<Mode> label="Search mode" value={mode} onChange={setMode} options={[{ value: "smart", label: "Smart Search" }, { value: "filter", label: "Filter Search", icon: <SlidersHorizontal size={15} aria-hidden="true" /> }]} />
          {mode === "smart" ? (
            <form className="search-panel__smart" onSubmit={submitSmart} aria-label="Smart search">
=======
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
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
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
<<<<<<< HEAD
        </motion.div>
      </motion.div>
=======
        </div>
      </div>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
    </section>
  );
}
