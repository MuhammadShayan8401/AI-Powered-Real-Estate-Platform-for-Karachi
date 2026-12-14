"use client";
<<<<<<< HEAD
import { useMemo } from "react";
import { KEYS } from "@/lib/storage";
import { useRememberedState } from "@/hooks/useRememberedState";
import { PrintButton } from "@/components/ui/PrintButton";
=======
import { useMemo, useState } from "react";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { analyseInvestment } from "@/lib/investment";
import { formatPct, formatPkr, formatMoney } from "@/lib/format";
import { useHistory } from "@/hooks/useHistory";
import { Input } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { StatCard } from "@/components/cards/StatCard";
import { BarList } from "@/components/charts/BarList";
import { LineChart } from "@/components/charts/LineChart";

const DEFAULTS = { price: "50000000", rent: "180000", expense: "15", costs: "120000", vacancy: "5", growth: "7", years: "5" };

export function InvestmentView() {
<<<<<<< HEAD
  const [f, setF] = useRememberedState(KEYS.toolInvest, DEFAULTS);
=======
  const [f, setF] = useState(DEFAULTS);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const { log } = useHistory();
  const n = (k: keyof typeof DEFAULTS) => Math.max(0, Number(f[k]) || 0);
  const years = Math.min(30, Math.max(1, Math.round(n("years"))));
  const r = useMemo(() => analyseInvestment({ price: n("price"), monthlyRent: n("rent"), expensePct: n("expense"), annualCosts: n("costs"), vacancyPct: n("vacancy"), appreciationPct: n("growth"), years }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [f]);
  const set = (k: keyof typeof DEFAULTS) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const priceOk = n("price") > 0;
  return (
    <section className="section section--top"><div className="wrap layout-aside">
      <div className="card form-card">
        <Input label="Purchase price (PKR)" type="number" min={0} value={f.price} onChange={set("price")} error={priceOk ? undefined : "Enter a purchase price."} />
        <Input label="Expected monthly rent (PKR)" type="number" min={0} value={f.rent} onChange={set("rent")} />
        <Input label="Running costs (% of rent)" type="number" min={0} value={f.expense} onChange={set("expense")} />
        <Input label="Annual maintenance and tax (PKR)" type="number" min={0} value={f.costs} onChange={set("costs")} />
        <Input label="Vacancy (% of the year)" type="number" min={0} max={100} value={f.vacancy} onChange={set("vacancy")} />
        <Input label="Assumed appreciation (% a year)" type="number" value={f.growth} onChange={set("growth")} />
        <Input label="Investment period (years)" type="number" min={1} max={30} value={f.years} onChange={set("years")} hint="1 to 30" />
        <Button variant="outline" disabled={!priceOk} onClick={() => log({ kind: "Investment", summary: `${formatMoney(n("price"))}, ${years} years`, result: `Net yield ${formatPct(r.netYield)}` })}>Save to history</Button>
      </div>
      <div>
        <Notice>Calculated live from your inputs and assumptions. This is decision support, not financial advice.</Notice>
<<<<<<< HEAD
        <div className="button-row"><PrintButton /></div>
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <div className="grid grid--stats-sm">
          <StatCard label="Annual rent (after vacancy)" value={formatPkr(r.annualRent)} />
          <StatCard label="Estimated expenses" value={formatPkr(r.expenses)} />
          <StatCard label="Net income a year" value={formatPkr(r.netIncome)} />
          <StatCard label="Gross yield" value={formatPct(r.grossYield, 2)} />
          <StatCard label="Net yield" value={formatPct(r.netYield, 2)} />
          <StatCard label={`${years}-year ROI`} value={formatPct(r.roiPct)} note={`${formatPct(r.annualRoiPct)} a year`} />
        </div>
        <div className="card">
          <h3 className="h3">Summary <Tag tone={r.tone === "good" ? "good" : r.tone === "ok" ? "warn" : "bad"}>{r.verdict}</Tag></h3>
          <BarList rows={[["Net income over period", Math.max(0, r.netIncome * years)], ["Assumed appreciation", Math.max(0, r.appreciation)], ["Expenses over period", r.expenses * years]]} format={formatPkr} />
          <p className="muted">Assumes constant rent and steady appreciation, and no financing costs. ROI = (net income over the period + appreciation) ÷ purchase price.</p>
        </div>
        <div className="card"><h3 className="h3">Cumulative return</h3>
          <LineChart labels={r.cumulative.map((_, i) => (i === 0 ? "Now" : `${i}y`))} series={[{ name: "Income plus appreciation", values: r.cumulative, color: "var(--terracotta)" }]} format={formatMoney} />
        </div>
      </div>
    </div></section>
  );
}
