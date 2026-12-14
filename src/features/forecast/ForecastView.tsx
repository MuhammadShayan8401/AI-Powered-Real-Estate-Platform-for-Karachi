"use client";
import { KEYS } from "@/lib/storage";
import { useRememberedState } from "@/hooks/useRememberedState";
import { PrintButton } from "@/components/ui/PrintButton";
import type { Scenario } from "@/types";
import { AREA_NAMES } from "@/data/areas";
import { HORIZONS, areaGrowth, buildSeries, projectValue } from "@/lib/forecast";
import { formatMoney } from "@/lib/format";
import { useHistory } from "@/hooks/useHistory";
import { Input, Select } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { LineChart } from "@/components/charts/LineChart";
import { StatCard } from "@/components/cards/StatCard";

export function ForecastView() {
  const [saved, setSaved] = useRememberedState(KEYS.toolForecast, { area: "DHA", value: "60000000", scenario: "Base" as Scenario });
  const { area, value, scenario } = saved;
  const setArea = (a: string) => setSaved({ ...saved, area: a });
  const setValue = (x: string) => setSaved({ ...saved, value: x });
  const setScenario = (x: Scenario) => setSaved({ ...saved, scenario: x });
  const { log } = useHistory();
  const v = Number(value);
  const valid = v > 0;
  const growth = areaGrowth(area, scenario);
  const series = valid ? buildSeries(v, area) : null;
  return (
    <section className="section section--top"><div className="wrap layout-aside">
      <div className="card form-card">
        <Select label="Area" value={area} onChange={(e) => setArea(e.target.value)} options={AREA_NAMES} />
        <Input label="Current estimated value (PKR)" type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} error={valid ? undefined : "Enter a value greater than zero."} />
        <Select label="Scenario" value={scenario} onChange={(e) => setScenario(e.target.value as Scenario)} options={["Cautious", "Base", "Optimistic"]} />
        <p className="muted">Assumed growth: <strong>{growth.toFixed(1)}% a year</strong> for {area} under the {scenario.toLowerCase()} scenario.</p>
        <Button variant="outline" disabled={!valid} onClick={() => log({ kind: "Forecast", summary: `${area}, ${formatMoney(v)}, ${scenario}`, result: `5-year ${formatMoney(projectValue(v, growth, 5))}` })}>Save to history</Button>
      </div>
      <div>
        <Notice>Illustrative scenarios from an assumed growth rate. These are not verified predictions of future market prices.</Notice>
        <div className="button-row"><PrintButton /></div>
        {series && <>
          <div className="grid grid--stats-sm">{HORIZONS.map((y) => <StatCard key={y} label={`${y}-year`} value={formatMoney(projectValue(v, growth, y))} note={`+${((projectValue(v, growth, y) / v - 1) * 100).toFixed(1)}% (range ${formatMoney(series.low[y])} – ${formatMoney(series.high[y])})`} />)}</div>
          <div className="card"><h3 className="h3">Value over 5 years <Tag>Scenario range shaded</Tag></h3>
            <LineChart labels={["Now", "1y", "2y", "3y", "4y", "5y"]} series={[{ name: `${scenario} scenario`, values: series[scenario === "Cautious" ? "low" : scenario === "Optimistic" ? "high" : "base"], color: "var(--terracotta)" }]} band={[series.low, series.high]} format={formatMoney} />
          </div>
          <div className="card"><h3 className="h3">Assumptions</h3><ul className="plain-list"><li>Constant yearly growth, compounded.</li><li>Cautious and optimistic scenarios shift the area rate by 3 points either way.</li><li>No market shocks, interest-rate changes or policy changes are modelled.</li></ul></div>
        </>}
      </div>
    </div></section>
  );
}
