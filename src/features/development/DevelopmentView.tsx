"use client";
import Image from "next/image";
import { useState } from "react";
import { AREA_NAMES, getArea } from "@/data/areas";
import { CATEGORY_NOTES, CATEGORY_WEIGHT, DEV_CATEGORIES, DEV_PROJECTS, type DevCategory } from "@/data/development";
import { Select } from "@/components/forms/Field";
import { Tag } from "@/components/ui/Tag";
import { BarList } from "@/components/charts/BarList";

export function DevelopmentView() {
  const [area, setArea] = useState("Gulshan-e-Iqbal");
  const [cats, setCats] = useState<DevCategory[]>(DEV_CATEGORIES);
  const a = getArea(area);
  const toggle = (c: DevCategory) => setCats((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const score = (c: DevCategory) => Math.min(10, (a.scores.Infrastructure * 0.5 + a.scores.Connectivity * 0.5) * CATEGORY_WEIGHT[c] + (a.growthPct - 6) * 0.15);
  const projects = DEV_PROJECTS.filter((p) => p.area === area && cats.includes(p.category));
  return (
    <section className="section section--top"><div className="wrap">
      <div className="notice notice--demo" role="note"><strong>Data status:</strong> no specific government or private project is listed, because none has been verified yet. Projects will be shown only with a cited public source. The scores below come from an illustrative weighting model.</div>
      <div className="legend" aria-label="Evidence labels"><Tag tone="good">Verified</Tag> confirmed by an official source <Tag>Sourced</Tag> reported, with a link <Tag tone="warn">Illustrative</Tag> example for the model only</div>
      <div className="layout-aside">
        <div className="card form-card">
          <Select label="Area" value={area} onChange={(e) => setArea(e.target.value)} options={AREA_NAMES} />
          <fieldset className="chip-group"><legend className="field__label">Development category</legend>
            <div className="chips">{DEV_CATEGORIES.map((c) => <button key={c} className={`chip ${cats.includes(c) ? "is-on" : ""}`} aria-pressed={cats.includes(c)} onClick={() => toggle(c)}>{c}</button>)}</div>
          </fieldset>
        </div>
        <div>
          <Image className="banner" src="/images/bahria-town-villas-street.webp" alt="Wide residential street lined with palm trees and villas" width={1066} height={800} priority sizes="(max-width: 900px) 100vw, 60vw" />
          <div className="card"><h3 className="h3">Illustrative impact by category · {area}</h3>
            {cats.length ? <BarList rows={cats.map((c) => [c, score(c)])} format={(v) => `${v.toFixed(1)} / 10`} max={10} /> : <p className="muted">Select a category.</p>}
          </div>
          <div className="card"><h3 className="h3">What each category can mean for property</h3><ul className="plain-list">{cats.map((c) => <li key={c}><strong>{c}.</strong> {CATEGORY_NOTES[c]}</li>)}</ul></div>
          <div className="card"><h3 className="h3">Project timeline</h3>
            {projects.length ? <ol className="timeline">{projects.map((p) => <li key={p.id}><Tag tone={p.status === "Verified" ? "good" : "neutral"}>{p.status}</Tag> {p.name} <a href={p.sourceUrl}>source</a></li>)}</ol>
              : <p className="muted">No verified or sourced projects for {area} yet. A verified entry will appear here as Planned → Under construction → Completed, each with its source.</p>}
          </div>
        </div>
      </div>
    </div></section>
  );
}
