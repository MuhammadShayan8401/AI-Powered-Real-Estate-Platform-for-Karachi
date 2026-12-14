<<<<<<< HEAD
"use client";
import { motion } from "framer-motion";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
export interface Series { name: string; values: number[]; color: string; dashed?: boolean }

/** Accessible SVG line chart with an optional shaded band between two series. */
export function LineChart({ labels, series, band, format, height = 240 }: { labels: string[]; series: Series[]; band?: [number[], number[]]; format: (v: number) => string; height?: number }) {
  const W = 560, padL = 14, padR = 14, padT = 16, padB = 30;
  const all = [...series.flatMap((s) => s.values), ...(band ? [...band[0], ...band[1]] : [])];
  const min = Math.min(...all) * 0.96, max = Math.max(...all) * 1.04;
  const r1 = (n: number) => Math.round(n * 10) / 10; // rounded so server and browser render identical SVG numbers
  const x = (i: number) => r1(padL + (i * (W - padL - padR)) / Math.max(1, labels.length - 1));
  const y = (v: number) => r1(padT + (1 - (v - min) / (max - min || 1)) * (height - padT - padB));
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const bandPath = band ? `${path(band[1])} ${band[0].map((v, i) => `L${x(band[0].length - 1 - i)},${y(band[0][band[0].length - 1 - i])}`).join(" ")} Z` : "";
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`Line chart: ${series.map((s) => s.name).join(", ")}`}>
        {[0, 0.5, 1].map((t) => { const v = min + (max - min) * t; return <g key={t}><line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} className="chart__grid" /><text x={padL} y={y(v) - 4} className="chart__axis">{format(v)}</text></g>; })}
<<<<<<< HEAD
        {band && <motion.path d={bandPath} className="chart__band" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }} />}
        {series.map((s) => <g key={s.name}>{s.dashed
          ? <motion.path d={path(s.values)} fill="none" stroke={s.color} strokeWidth={3} strokeDasharray="6 6" strokeLinecap="round" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
          : <motion.path d={path(s.values)} fill="none" stroke={s.color} strokeWidth={3} strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: "easeInOut" }} />}{s.values.map((v, i) => <motion.circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill={s.color} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.12, duration: 0.3 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />)}</g>)}
=======
        {band && <path d={bandPath} className="chart__band" />}
        {series.map((s) => <g key={s.name}><path d={path(s.values)} fill="none" stroke={s.color} strokeWidth={3} strokeDasharray={s.dashed ? "6 6" : undefined} strokeLinecap="round" />{s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill={s.color} />)}</g>)}
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        {labels.map((l, i) => <text key={l} x={x(i)} y={height - 8} textAnchor="middle" className="chart__axis">{l}</text>)}
      </svg>
      <figcaption className="chart__legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}{band && <span><i className="chart__swatch" />Range</span>}</figcaption>
    </figure>
  );
}
