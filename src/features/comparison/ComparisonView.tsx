"use client";
import { useState } from "react";
import { AREAS, averageScore } from "@/data/areas";
import { LOCATION_FACTORS } from "@/types";
import type { AreaProfile } from "@/types";
import { formatPkr } from "@/lib/format";
import { Notice } from "@/components/ui/Notice";
import { BarList } from "@/components/charts/BarList";

interface Metric { label: string; get: (a: AreaProfile) => number; better: "low" | "high"; fmt: (v: number) => string }
const METRICS: Metric[] = [
  { label: "Price per sq yd", get: (a) => a.ratePerSqYd, better: "low", fmt: formatPkr },
  { label: "Monthly rent (sample unit)", get: (a) => a.rentPerMonth, better: "low", fmt: formatPkr },
  { label: "Assumed annual growth", get: (a) => a.growthPct, better: "high", fmt: (v) => `${v}%` },
  { label: "Overall location score", get: averageScore, better: "high", fmt: (v) => v.toFixed(1) },
  ...LOCATION_FACTORS.map((f): Metric => ({ label: f, get: (a) => a.scores[f], better: "high", fmt: (v) => v.toFixed(1) })),
];

export function ComparisonView() {
  const [selected, setSelected] = useState<string[]>(["DHA", "Bahria Town Karachi", "Gulshan-e-Iqbal"]);
  const toggle = (n: string) => setSelected((s) => (s.includes(n) ? s.filter((x) => x !== n) : s.length < 4 ? [...s, n] : s));
  const chosen = AREAS.filter((a) => selected.includes(a.name));
  return (
    <section className="section section--top"><div className="wrap">
      <div className="chips" role="group" aria-label="Choose 2 to 4 areas">
        {AREAS.map((a) => <button key={a.name} className={`chip ${selected.includes(a.name) ? "is-on" : ""}`} aria-pressed={selected.includes(a.name)} onClick={() => toggle(a.name)}>{a.name}</button>)}
      </div>
      <p className="muted">Select 2 to 4 areas. Best and weakest values are marked per row, based on what each metric means.</p>
      <Notice>Sample data. For price and rent, lower is marked favourable from a buyer or tenant view; for scores and growth, higher is favourable.</Notice>
      {chosen.length < 2 ? <div className="card empty"><p>Select at least two areas to compare.</p></div> : (<>
        <div className="card table-card"><div className="table-scroll"><table>
          <thead><tr><th scope="col">Metric</th>{chosen.map((a) => <th scope="col" key={a.name}>{a.name}</th>)}</tr></thead>
          <tbody>{METRICS.map((m) => {
            const vals = chosen.map(m.get), best = m.better === "low" ? Math.min(...vals) : Math.max(...vals), worst = m.better === "low" ? Math.max(...vals) : Math.min(...vals), tied = best === worst;
            return <tr key={m.label}><th scope="row">{m.label}</th>{vals.map((v, i) => <td key={i} className={!tied && v === best ? "is-best" : !tied && v === worst ? "is-worst" : ""}>{m.fmt(v)}{!tied && v === best ? " ▲ best" : !tied && v === worst ? " ▼ weakest" : ""}</td>)}</tr>;
          })}</tbody>
        </table></div></div>
        <div className="grid grid--two">
          <div className="card"><h3 className="h3">Price per sq yd</h3><BarList rows={chosen.map((a) => [a.name, a.ratePerSqYd])} format={formatPkr} /></div>
          <div className="card"><h3 className="h3">Monthly rent (sample unit)</h3><BarList rows={chosen.map((a) => [a.name, a.rentPerMonth])} format={formatPkr} /></div>
        </div>
      </>)}
    </div></section>
  );
}
