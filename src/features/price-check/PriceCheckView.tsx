"use client";
import { useState, type FormEvent } from "react";
<<<<<<< HEAD
import { motion } from "framer-motion";
import { KEYS } from "@/lib/storage";
import { useRememberedState } from "@/hooks/useRememberedState";
import { PrintButton } from "@/components/ui/PrintButton";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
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

const AMENITIES = ["Parking", "Security", "Generator", "Gas", "Lift", "Garden"];

export function PriceCheckView() {
<<<<<<< HEAD
  const [f, setF] = useRememberedState(KEYS.toolPrice, { area: "DHA", type: "House" as PropertyType, size: "240", beds: "4", baths: "3", condition: "Good" as Condition, asking: "", amenities: ["Parking", "Security"] as string[] });
  const amenities = f.amenities;
=======
  const [f, setF] = useState({ area: "DHA", type: "House" as PropertyType, size: "240", beds: "4", baths: "3", condition: "Good" as Condition, asking: "" });
  const [amenities, setAmenities] = useState<string[]>(["Parking", "Security"]);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [asking, setAsking] = useState(0);
  const [error, setError] = useState("");
  const { log } = useHistory();
  const unit = f.type === "Apartment" ? "sq ft" : "sq yd";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const size = Number(f.size);
    if (!(size > 0)) { setError("Enter a covered area greater than zero."); setResult(null); return; }
    setError("");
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
<<<<<<< HEAD
        <ChipGroup label="Amenities" options={AMENITIES} value={amenities} onToggle={(o) => setF({ ...f, amenities: amenities.includes(o) ? amenities.filter((x) => x !== o) : [...amenities, o] })} />
=======
        <ChipGroup label="Amenities" options={AMENITIES} value={amenities} onToggle={(o) => setAmenities((a) => (a.includes(o) ? a.filter((x) => x !== o) : [...a, o]))} />
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <Button variant="accent" full>Check price</Button>
      </form>
      <div>
        <Notice>Rule-based demo using sample area rates. It is not a trained model and not a formal valuation.</Notice>
        {!result ? <ResultPanel empty="Fill in the property details and press “Check price”." /> : (
          <ResultPanel title="Estimated fair range">
            <h2 className="result__range">{formatMoney(result.low)} – {formatMoney(result.high)}</h2>
            <p className="muted">Midpoint {formatPkr(result.mid)} · about {formatPkr(result.perUnit)} per {result.unit}</p>
            {result.verdict && <p>Asking {formatPkr(asking)}: <Tag tone={verdictTone(result.verdict)}>{result.verdict}</Tag></p>}
<<<<<<< HEAD
            {meter && <div className="meter" aria-hidden="true"><motion.div className="meter__band" initial={false} animate={{ left: `${meter.band[0]}%`, width: `${meter.band[1] - meter.band[0]}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />{meter.ask !== null && <motion.div className="meter__mark" initial={{ left: "0%" }} animate={{ left: `${meter.ask}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }}><b>Asking</b></motion.div>}</div>}
            <h3 className="h3">What drives the estimate</h3>
            <BarList rows={result.drivers} format={formatPkr} />
            <p className="muted">Confidence: <Tag tone="warn">Low · sample model</Tag></p>
            <PrintButton />
=======
            {meter && <div className="meter" aria-hidden="true"><div className="meter__band" style={{ left: `${meter.band[0]}%`, width: `${meter.band[1] - meter.band[0]}%` }} />{meter.ask !== null && <div className="meter__mark" style={{ left: `${meter.ask}%` }}><b>Asking</b></div>}</div>}
            <h3 className="h3">What drives the estimate</h3>
            <BarList rows={result.drivers} format={formatPkr} />
            <p className="muted">Confidence: <Tag tone="warn">Low · sample model</Tag></p>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          </ResultPanel>
        )}
      </div>
    </div></section>
  );
}
