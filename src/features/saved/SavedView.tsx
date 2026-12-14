"use client";
import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";
import { useProperties } from "@/hooks/useProperties";
<<<<<<< HEAD
import type { Property, PropertyId } from "@/types";
import { formatMoney, formatPkr } from "@/lib/format";
import { getArea, averageScore } from "@/data/areas";
import { sqFtEquivalent } from "@/data/properties";
import { estimateValue } from "@/lib/valuation";
import { Tag, verdictTone } from "@/components/ui/Tag";
=======
import type { PropertyId } from "@/types";
import { formatMoney } from "@/lib/format";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
<<<<<<< HEAD
import { SkeletonCards } from "@/components/ui/Skeleton";
import { API_ENABLED } from "@/lib/api";

/** Sample-rate check for one listing, used in the comparison table. Rentals have no sale verdict. */
function quickCheck(p: Property) {
  if (p.mode === "Rent") return null;
  const apartment = p.type === "Apartment";
  const sqft = sqFtEquivalent(p);
  return estimateValue({ area: p.area, type: p.type, size: apartment ? sqft : sqft / 9, beds: p.beds, condition: "Good", amenities: 0, asking: p.price });
}

=======
import { API_ENABLED } from "@/lib/api";

>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
export function SavedView() {
  const { saved, toggle, ready } = useSavedProperties();
  const { properties: PROPERTIES } = useProperties();
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [picked, setPicked] = useState<PropertyId[]>([]);
  const [open, setOpen] = useState(false);
  const list = PROPERTIES.filter((p) => saved.includes(p.id) && (type === "All" || p.type === type) && `${p.title} ${p.area}`.toLowerCase().includes(q.toLowerCase()));
  const compare = PROPERTIES.filter((p) => picked.includes(p.id));
  const pick = (id: PropertyId) => setPicked((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 3 ? [...s, id] : s));
  const remove = (id: PropertyId) => { toggle(id); setPicked((s) => s.filter((x) => x !== id)); };
  return (
    <section className="section section--top"><div className="wrap">
      <Notice>{API_ENABLED ? "Your saved list is stored in your Aashiana account, so it follows you across devices." : "Your saved list is kept in this browser (localStorage)."}</Notice>
      <div className="toolbar">
        <input className="control control--pill" aria-label="Search saved properties" placeholder="Search saved homes…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">{["All", "House", "Apartment", "Plot"].map((t) => <button key={t} className={`chip ${type === t ? "is-on" : ""}`} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}</div>
        <Button variant="accent" disabled={picked.length < 2} onClick={() => setOpen(true)}>Compare ({picked.length}/3)</Button>
      </div>
<<<<<<< HEAD
      {!ready ? <SkeletonCards count={3} /> : list.length ? (
=======
      {!ready ? null : list.length ? (
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <div className="grid grid--cards">{list.map((p, i) => (
          <PropertyCard key={p.id} priority={i < 2} property={p} actions={<div className="card-actions">
            <button className={`btn btn--sm ${picked.includes(p.id) ? "btn--accent" : "btn--outline"}`} aria-pressed={picked.includes(p.id)} onClick={() => pick(p.id)}>{picked.includes(p.id) ? "Selected" : "Compare"}</button>
            <button className="btn btn--outline btn--sm" onClick={() => remove(p.id)}><X size={14} /> Remove</button></div>} />
        ))}</div>
      ) : <div className="card empty"><h3>No saved properties</h3><p>Save homes from <Link href="/search">search</Link> to build your shortlist.</p></div>}
      <Modal open={open} title="Compare saved properties" onClose={() => setOpen(false)}>
        <div className="table-scroll"><table>
          <thead><tr><th scope="col"><span className="sr-only">Property</span></th>{compare.map((p) => <th scope="col" key={p.id}>{p.title}</th>)}</tr></thead>
          <tbody>
<<<<<<< HEAD
            {([["Area", (p) => p.area], ["Price", (p) => formatMoney(p.price) + (p.mode === "Rent" ? "/mo" : "")], ["Size", (p) => `${p.size} ${p.unit}`], ["Bedrooms", (p) => (p.beds ? String(p.beds) : "—")], ["Bathrooms", (p) => (p.baths ? String(p.baths) : "—")], ["Location score", (p) => `${averageScore(getArea(p.area)).toFixed(1)} / 10`], ["Estimated fair range", (p) => { const r = quickCheck(p); return r ? `${formatMoney(r.low)} – ${formatMoney(r.high)}` : "—"; }]] as [string, (p: (typeof compare)[number]) => string][])
              .map(([label, f]) => <tr key={label}><th scope="row">{label}</th>{compare.map((p) => <td key={p.id}>{f(p)}</td>)}</tr>)}
            <tr><th scope="row">Price check</th>{compare.map((p) => { const r = quickCheck(p); return <td key={p.id}>{r?.verdict ? <><Tag tone={verdictTone(r.verdict)}>{r.verdict}</Tag><br /><small className="muted">asking {formatPkr(p.price)}</small></> : "—"}</td>; })}</tr>
=======
            {([["Area", (p) => p.area], ["Price", (p) => formatMoney(p.price) + (p.mode === "Rent" ? "/mo" : "")], ["Size", (p) => `${p.size} ${p.unit}`], ["Bedrooms", (p) => (p.beds ? String(p.beds) : "—")], ["Bathrooms", (p) => (p.baths ? String(p.baths) : "—")]] as [string, (p: (typeof compare)[number]) => string][])
              .map(([label, f]) => <tr key={label}><th scope="row">{label}</th>{compare.map((p) => <td key={p.id}>{f(p)}</td>)}</tr>)}
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          </tbody>
        </table></div>
      </Modal>
    </div></section>
  );
}
