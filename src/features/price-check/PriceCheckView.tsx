"use client";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { KEYS } from "@/lib/storage";
import { useRememberedState } from "@/hooks/useRememberedState";
import { PrintButton } from "@/components/ui/PrintButton";
import type { Condition, PropertyType } from "@/types";
import { AREA_NAMES } from "@/data/areas";
import { estimateValue, type ValuationResult } from "@/lib/valuation";
import { formatMoney, formatPkr } from "@/lib/format";
import { useHistory } from "@/hooks/useHistory";
import { Input, Select, ChipGroup } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag, verdictTone } from "@/components/ui/Tag";
import { ResultPanel } from "@/components/cards/ResultPanel";
import { BarList } from "@/components/charts/BarList";
import { PopNumber } from "@/components/motion/PopNumber";
import { SwapText } from "@/components/motion/SwapText";
import { SkeletonReveal } from "@/components/motion/SkeletonReveal";
import { ResultSkeleton } from "@/components/ui/Skeleton";

const AMENITIES = ["Parking", "Security", "Generator", "Gas", "Lift", "Garden"];
/** The estimate is instant on this rule-based demo; a short pending state shows the loading effects. Set to 0 to remove it. */
const PENDING_MS = 600;

export function PriceCheckView() {
  const [f, setF] = useRememberedState(KEYS.toolPrice, { area: "DHA", type: "House" as PropertyType, size: "240", beds: "4", baths: "3", condition: "Good" as Condition, asking: "", amenities: ["Parking", "Security"] as string[] });
  const amenities = f.amenities;
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [asking, setAsking] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { log } = useHistory();
  const unit = f.type === "Apartment" ? "sq ft" : "sq yd";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    const size = Number(f.size);
    if (!(size > 0)) { setError("Enter a covered area greater than zero."); setResult(null); return; }
    setError("");
    if (PENDING_MS > 0 && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setPending(true); await new Promise((r) => setTimeout(r, PENDING_MS)); setPending(false); }
    const askingNum = Number(f.asking) || 0;
    const r = estimateValue({ area: f.area, type: f.type, size, beds: Number(f.beds) || 0, condition: f.condition, amenities: amenities.length, asking: askingNum });
    setResult(r); setAsking(askingNum);
    log({ kind: "Price check", summary: `${f.area}, ${size} ${unit} ${f.type.toLowerCase()}`, result: r.verdict ?? `${formatMoney(r.low)} – ${formatMoney(r.high)}` });
  };

  const meter = (() => {
    if (!result) return null;
    const lo = result.low * 0.7, hi = result.high * 1.3, pos = (v: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
    return { band: [pos(result.low), pos(result.high)], ask: asking > 0 ? pos(asking) : null };
  })();

  return (
    <section className="section section--top"><div className="wrap layout-aside">
      <form className="card form-card" onSubmit={submit} noValidate>
        <Select label="Area" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} options={AREA_NAMES} />
        <Select label="Property type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as PropertyType })} options={["House", "Apartment", "Plot"]} />
        <Input label={`Covered area (${unit})`} type="number" min={1} value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })} error={error} />
        <div className="form-row"><Input label="Bedrooms" type="number" min={0} value={f.beds} onChange={(e) => setF({ ...f, beds: e.target.value })} /><Input label="Bathrooms" type="number" min={0} value={f.baths} onChange={(e) => setF({ ...f, baths: e.target.value })} /></div>
        <Select label="Condition" value={f.condition} onChange={(e) => setF({ ...f, condition: e.target.value as Condition })} options={["New", "Good", "Needs work"]} />
        <Input label="Asking price (PKR, optional)" type="number" min={0} value={f.asking} onChange={(e) => setF({ ...f, asking: e.target.value })} />
        <ChipGroup label="Amenities" options={AMENITIES} value={amenities} onToggle={(o) => setF({ ...f, amenities: amenities.includes(o) ? amenities.filter((x) => x !== o) : [...amenities, o] })} />
        <Button variant="accent" full disabled={pending}><SwapText>{pending ? "Estimating…" : result ? "Check again" : "Check price"}</SwapText></Button>
      </form>
      <div>
        <Notice>Rule-based demo on sample rates. Not a formal valuation.</Notice>
        <SkeletonReveal ready={!pending} skeleton={<ResultSkeleton label="Estimating the fair range…" />}>
        {!result ? <ResultPanel empty="Fill in the property details and press “Check price”." /> : (
          <ResultPanel title="Estimated fair range">
            <h2 className="result__range"><PopNumber value={`${formatMoney(result.low)} – ${formatMoney(result.high)}`} /></h2>
            <p className="muted">Midpoint {formatPkr(result.mid)}, about {formatPkr(result.perUnit)} per {result.unit}</p>
            {result.verdict && <p>Asking {formatPkr(asking)}: <Tag tone={verdictTone(result.verdict)}>{result.verdict}</Tag></p>}
            {meter && <div className="meter" aria-hidden="true"><motion.div className="meter__band" initial={false} animate={{ left: `${meter.band[0]}%`, width: `${meter.band[1] - meter.band[0]}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />{meter.ask !== null && <motion.div className="meter__mark" initial={{ left: "0%" }} animate={{ left: `${meter.ask}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }}><b>Asking</b></motion.div>}</div>}
            <h3 className="h3">What drives the estimate</h3>
            <BarList rows={result.drivers} format={formatPkr} />
            <p className="muted">Confidence: <Tag tone="warn">Low, sample model</Tag></p>
            <PrintButton />
          </ResultPanel>
        )}
        </SkeletonReveal>
      </div>
    </div></section>
  );
}
