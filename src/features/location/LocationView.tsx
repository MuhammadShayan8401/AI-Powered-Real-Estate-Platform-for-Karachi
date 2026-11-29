"use client";
import { useState } from "react";
import { AREAS, AREA_NAMES, averageScore, getArea } from "@/data/areas";
import { LOCATION_FACTORS } from "@/types";
import { Select } from "@/components/forms/Field";
import { Notice } from "@/components/ui/Notice";
import { ScoreRing } from "@/components/charts/ScoreRing";
import { BarList } from "@/components/charts/BarList";

const MAP_POS: Record<string, [number, number]> = { DHA: [62, 78], Clifton: [48, 84], "Gulshan-e-Iqbal": [55, 34], "Gulistan-e-Jauhar": [68, 40], "North Nazimabad": [40, 22], "Bahria Town Karachi": [88, 18], "Scheme 33": [78, 30], PECHS: [50, 56], "Federal B Area": [46, 38], Saddar: [34, 66] };
const label = (v: number) => (v >= 8 ? "Very good" : v >= 7 ? "Good" : v >= 6 ? "Fair" : "Limited");

export function LocationView({ initialArea }: { initialArea: string }) {
  const [name, setName] = useState(initialArea);
  const a = getArea(name);
  const overall = averageScore(a);
  const entries = LOCATION_FACTORS.map((f) => [f, a.scores[f]] as [string, number]);
  const best = entries.reduce((m, e) => (e[1] > m[1] ? e : m)), weakest = entries.reduce((m, e) => (e[1] < m[1] ? e : m));
  return (
    <section className="section section--top"><div className="wrap">
      <Notice>Illustrative scores. Safety, flood and utility data are intentionally not shown until verified sources are connected.</Notice>
      <div className="layout-aside">
        <div className="card">
          <Select label="Neighbourhood" value={name} onChange={(e) => setName(e.target.value)} options={AREA_NAMES} />
          <div className="center"><ScoreRing value={overall} label="Overall score" size={150} /></div>
          <p className="center"><strong>{label(overall)}</strong> overall. Strongest: {best[0]} ({best[1].toFixed(1)}). Weakest: {weakest[0]} ({weakest[1].toFixed(1)}).</p>
          <BarList rows={entries} format={(v) => v.toFixed(1)} max={10} />
        </div>
        <div>
          <div className="map" role="img" aria-label="Stylised, not-to-scale map of Karachi areas">
            {AREAS.map((x) => { const [l, t] = MAP_POS[x.name]; return <button key={x.name} className={`map__pin ${x.name === name ? "is-on" : ""}`} style={{ left: `${l}%`, top: `${t}%` }} onClick={() => setName(x.name)}>{x.name}</button>; })}
          </div>
          <p className="muted">Stylised illustration, not to scale. Select a pin to change area.</p>
          <div className="grid grid--rings">{entries.map(([f, v]) => <div className="card center" key={f}><ScoreRing value={v} label={f} size={110} /></div>)}</div>
        </div>
      </div>
    </div></section>
  );
}
