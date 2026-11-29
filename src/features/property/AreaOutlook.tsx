import Link from "next/link";
import { getAreaOutlook } from "@/lib/areaOutlook";
import { formatPkr } from "@/lib/format";
import { LineChart } from "@/components/charts/LineChart";
import { BarList } from "@/components/charts/BarList";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { StatCard } from "@/components/cards/StatCard";

/** Forecast for the property's own area. The area comes from the listing; the visitor never selects it. */
export function AreaOutlook({ area }: { area: string }) {
  const data = getAreaOutlook(area);
  if (!data) {
    return (
      <section className="card outlook" aria-labelledby="outlook-title"><h2 id="outlook-title" className="h3">Area Outlook &amp; Future Forecast</h2>
        <p className="muted">Forecast data is not available for {area} yet. No estimate is shown rather than guessing one.</p></section>);
  }
  const { profile, horizons, series, factors, projects } = data;
  return (
    <section className="card outlook" aria-labelledby="outlook-title">
      <div className="eyebrow">{profile.name}</div>
      <h2 id="outlook-title" className="h3 outlook__title">Area Outlook &amp; Future Forecast</h2>
      <Notice>Illustrative sample data and scenarios, not verified market prices. Forecasts are not guaranteed future prices.</Notice>
      <div className="grid grid--stats-sm">
        <StatCard label="Indicative area rate (sample)" value={`${formatPkr(data.ratePerSqYd)}`} note="per sq yd" />
        {horizons.map((h) => <StatCard key={h.years} label={`${h.years}-year outlook`} value={formatPkr(h.base)} note={`Range ${formatPkr(h.low)} – ${formatPkr(h.high)} per sq yd`} />)}
      </div>
      <div className="outlook__cols">
        <div><h3 className="h3">Potential price trend <Tag>Assumed {data.growthBase.toFixed(1)}% a year</Tag></h3>
          <LineChart labels={["Now", "1y", "2y", "3y", "4y", "5y"]} series={[{ name: "Base scenario (area rate per sq yd)", values: series.base, color: "var(--terracotta)" }]} band={[series.low, series.high]} format={(v) => `${Math.round(v / 1000)}k`} /></div>
        <div><h3 className="h3">Factors that could influence the market</h3>
          <BarList rows={factors.map(([f, v]) => [`${f} (illustrative score)`, v])} format={(v) => `${v.toFixed(1)} / 10`} max={10} />
          <p className="muted">{profile.note}</p></div>
      </div>
      <h3 className="h3">Development outlook</h3>
      {projects.length ? <ul className="plain-list">{projects.map((p) => <li key={p.id}><Tag>{p.status}</Tag> {p.name} <a href={p.sourceUrl}>source</a></li>)}</ul>
        : <p className="muted">No verified or sourced development projects are on record for {profile.name}, so none are listed. Roads, transit and utilities can shape demand; see the <Link href="/development">development page</Link> for how each category is weighed.</p>}
      <p className="muted">Timeframe: 1, 3 and 5 years. <Link href="/forecast">Try your own numbers in the Forecast tool.</Link></p>
    </section>
  );
}
