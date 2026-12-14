"use client";
import { useEffect, useMemo, useRef, useState } from "react";
<<<<<<< HEAD
import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal } from "lucide-react";
=======
import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal, Sparkles } from "lucide-react";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { SIZE_UNITS, SQFT_PER_UNIT, sqFtEquivalent } from "@/data/properties";
import type { SizeUnit } from "@/types";
import { AREA_NAMES } from "@/data/areas";
import { interpretQuery, type ParsedQuery } from "@/lib/smartSearch";
import { useProperties } from "@/hooks/useProperties";
import { useRemoteSearch } from "@/hooks/useRemoteSearch";
import { API_ENABLED } from "@/lib/api";
<<<<<<< HEAD
import { PropertyMap, type MapBounds, type MapPin } from "@/components/map/PropertyMap";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { Input, Select } from "@/components/forms/Field";
import { Notice } from "@/components/ui/Notice";
import { SkeletonCards } from "@/components/ui/Skeleton";
=======
import { PropertyMap, type MapPin } from "@/components/map/PropertyMap";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { Input, Select } from "@/components/forms/Field";
import { Notice } from "@/components/ui/Notice";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/forms/Segmented";
import { SmartSearchBox } from "./SmartSearchBox";
import { UnderstoodPanel } from "./UnderstoodPanel";

export interface SearchInit { view?: "smart" | "filter"; q?: string; area?: string; type?: string; mode?: string; min?: string; max?: string }
type View = "smart" | "filter";
type Sort = "Featured" | "Price: low to high" | "Price: high to low";
const ANY = "Any";
const EMPTY = { keyword: "", area: ANY, type: ANY, mode: ANY, min: "", max: "", beds: ANY, baths: ANY, size: "", sizeUnit: "sq ft" as SizeUnit };
type Filters = typeof EMPTY;

export function SearchView({ initial }: { initial: SearchInit }) {
  const { properties } = useProperties({ skip: API_ENABLED });
  const [f, setF] = useState<Filters>({ ...EMPTY, area: initial.area ?? ANY, type: initial.type ?? ANY, mode: initial.mode ?? ANY, min: initial.min ?? "", max: initial.max ?? "" });
  const hasFilterParams = !!(initial.area || initial.type || initial.mode || initial.min || initial.max);
  const [view, setView] = useState<View>(initial.view ?? (hasFilterParams && !initial.q ? "filter" : "smart"));
  const [query, setQuery] = useState(initial.q ?? "");
  const [sort, setSort] = useState<Sort>("Featured");
  const [list, setList] = useState(false);
  const [showMap, setShowMap] = useState(false);
<<<<<<< HEAD
  const [hoverId, setHoverId] = useState<string | number | null>(null);
  const [areaBounds, setAreaBounds] = useState<MapBounds | null>(null);
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const [parsed, setParsed] = useState<ParsedQuery | null>(null);
  const [edited, setEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Filters) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setEdited(true); };
  const setNum = (k: "min" | "max" | "size") => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value.replace(/\D/g, "") }); setEdited(true); };

  const runSmart = async (q: string) => {
    setBusy(true);
    const p = await interpretQuery(q);
    setParsed(p); setEdited(false);
    setF({
      keyword: p.keywords.join(" "), area: p.area ?? ANY, type: p.type ?? ANY, mode: p.mode ?? ANY,
      min: p.minPrice !== undefined ? String(Math.round(p.minPrice)) : "", max: p.maxPrice !== undefined ? String(Math.round(p.maxPrice)) : "",
      beds: p.beds !== undefined ? `${Math.min(Math.max(p.beds, 1), 5)}+` : ANY, baths: ANY, sizeUnit: "sq ft",
      size: p.minSize ? String(Math.round(p.minSize.unit === "sq yd" ? p.minSize.value * 9 : p.minSize.value)) : "",
    });
    setBusy(false);
  };
  const reset = () => { setF(EMPTY); setParsed(null); setEdited(false); setQuery(""); };
  const autoRan = useRef(false);
  useEffect(() => { if (autoRan.current || !initial.q?.trim() || (initial.view ?? "smart") !== "smart") return; autoRan.current = true; void runSmart(initial.q); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Backend mode: the filters become query parameters of GET /api/properties (server-side multi-filter search).
  const serverParams = useMemo(() => ({
    q: f.keyword.trim() || undefined, area: f.area === ANY ? undefined : f.area, type: f.type === ANY ? undefined : f.type, mode: f.mode === ANY ? undefined : f.mode,
    min_price: f.min || undefined, max_price: f.max || undefined, min_beds: f.beds === ANY ? undefined : +f.beds[0], min_baths: f.baths === ANY ? undefined : +f.baths[0], min_size: f.size || undefined, size_unit: f.sizeUnit,
    sort: sort === "Price: low to high" ? "price_asc" : sort === "Price: high to low" ? "price_desc" : "newest", page_size: 100,
  }), [f, sort]);
  const remote = useRemoteSearch(serverParams, API_ENABLED);

  const localResults = useMemo(() => {
    const words = f.keyword.toLowerCase().split(/\s+/).filter(Boolean);
    const out = properties.filter((p) => {
      const hay = `${p.title} ${p.area} ${p.type} ${p.mode} ${p.description ?? ""}`.toLowerCase();
      return (f.area === ANY || p.area === f.area) && (f.type === ANY || p.type === f.type) && (f.mode === ANY || p.mode === f.mode) &&
        (!f.min || p.price >= +f.min) && (!f.max || p.price <= +f.max) && (f.beds === ANY || p.beds >= +f.beds[0]) && (f.baths === ANY || p.baths >= +f.baths[0]) &&
        (!f.size || sqFtEquivalent(p) >= +f.size * SQFT_PER_UNIT[f.sizeUnit]) && words.every((w) => hay.includes(w));
    });
    if (sort === "Price: low to high") out.sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low") out.sort((a, b) => b.price - a.price);
    return out;
  }, [f, sort, properties]);
  const results = API_ENABLED ? remote.items : localResults;
  const total = API_ENABLED ? remote.total : localResults.length;
<<<<<<< HEAD
  // "Search this area" narrows the list to listings inside the visible map; the map itself keeps showing every result.
  const shown = useMemo(() => areaBounds ? results.filter((p) => p.latitude != null && p.longitude != null && p.latitude >= areaBounds.south && p.latitude <= areaBounds.north && p.longitude >= areaBounds.west && p.longitude <= areaBounds.east) : results, [results, areaBounds]);
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const pins = useMemo<MapPin[]>(() => results.filter((p) => p.latitude != null && p.longitude != null).map((p) => ({ id: p.id, lat: p.latitude!, lng: p.longitude!, label: `${p.title} · ${p.area}`, href: `/property/${p.id}` })), [results]);

  return (
    <section className="section section--top"><div className="wrap">
<<<<<<< HEAD
      <Notice>{API_ENABLED ? "Smart Search here is a rule-based sentence parser (the Gemini-powered version is planned for Phase 2). Results come from the live Aashiana API: admin-approved seller listings plus the seeded sample listings, which are illustrative and marked as sample." : "Smart Search here is a rule-based sentence parser, not a connected AI model. Results come from sample listings and seller listings approved in this browser (demo)."}</Notice>
      {API_ENABLED && remote.error && <Notice tone="error">{remote.error}</Notice>}
      <Segmented<View> label="Search mode" value={view} onChange={setView} options={[{ value: "smart", label: "Smart Search" }, { value: "filter", label: "Filter Search", icon: <SlidersHorizontal size={15} aria-hidden="true" /> }]} />
=======
      <Notice>{API_ENABLED ? "AI Smart Search here is a rule-based sentence parser (the Gemini-powered version is planned for Phase 2). Results come from the live Aashiana API: admin-approved seller listings plus the seeded sample listings, which are illustrative and marked as sample." : "AI Smart Search here is a rule-based sentence parser, not a connected AI model. Results come from sample listings and seller listings approved in this browser (demo)."}</Notice>
      {API_ENABLED && remote.error && <Notice tone="error">{remote.error}</Notice>}
      <Segmented<View> label="Search mode" value={view} onChange={setView} options={[{ value: "smart", label: "AI Smart Search", icon: <Sparkles size={15} aria-hidden="true" /> }, { value: "filter", label: "Filter Search", icon: <SlidersHorizontal size={15} aria-hidden="true" /> }]} />
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      {view === "smart" ? <>
        <SmartSearchBox query={query} setQuery={setQuery} busy={busy} onSearch={(q) => void runSmart(q)} onClear={reset} />
        {parsed && <UnderstoodPanel parsed={parsed} edited={edited} />}
        <p className="muted">Prefer to set filters yourself? <button type="button" className="link-btn" onClick={() => setView("filter")}>Switch to Filter Search</button>. Your current filters carry over.</p>
      </> : <>
<<<<<<< HEAD
        {parsed && <p className="muted">Filters were filled in from your search “{parsed.original}”. Edit them freely.</p>}
=======
        {parsed && <p className="muted">Filters were filled in from your AI search “{parsed.original}”. Edit them freely.</p>}
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <div className="card filters">
          <Input label="Keyword" placeholder="villa, DHA…" value={f.keyword} onChange={set("keyword")} />
          <Select label="Location" value={f.area} onChange={set("area")} options={[ANY, ...AREA_NAMES]} />
          <Select label="Property type" value={f.type} onChange={set("type")} options={[ANY, "House", "Apartment", "Plot"]} />
          <Select label="Buy / Rent" value={f.mode} onChange={set("mode")} options={[ANY, "Buy", "Rent"]} />
          <Input label="Min price (PKR)" inputMode="numeric" value={f.min} onChange={setNum("min")} />
          <Input label="Max price (PKR)" inputMode="numeric" value={f.max} onChange={setNum("max")} />
          <Select label="Min bedrooms" value={f.beds} onChange={set("beds")} options={[ANY, "1+", "2+", "3+", "4+", "5+"]} />
          <Select label="Min bathrooms" value={f.baths} onChange={set("baths")} options={[ANY, "1+", "2+", "3+", "4+", "5+"]} />
          <Input label="Min size" inputMode="numeric" hint="1 sq yd = 9 sq ft, 1 marla = 272.25 sq ft" value={f.size} onChange={setNum("size")} />
          <Select label="Size unit" value={f.sizeUnit} onChange={set("sizeUnit")} options={SIZE_UNITS} />
          <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} options={["Featured", "Price: low to high", "Price: high to low"]} />
          <Button variant="outline" onClick={reset} type="button">Reset</Button>
        </div>
      </>}
      <div className="toolbar">
<<<<<<< HEAD
        <strong aria-live="polite">{API_ENABLED && remote.loading ? "Searching…" : `${areaBounds ? shown.length : total} ${(areaBounds ? shown.length : total) === 1 ? "property" : "properties"}`}</strong>
=======
        <strong aria-live="polite">{API_ENABLED && remote.loading ? "Searching…" : `${total} ${total === 1 ? "property" : "properties"}`}</strong>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <div className="toolbar__views">
          {view === "smart" && <label className="sr-only" htmlFor="sort-smart">Sort results</label>}
          {view === "smart" && <select id="sort-smart" className="control control--sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>{["Featured", "Price: low to high", "Price: high to low"].map((o) => <option key={o}>{o}</option>)}</select>}
          <button className={`btn btn--outline btn--sm ${!list ? "is-on" : ""}`} aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={16} /> Grid</button>
          <button className={`btn btn--outline btn--sm ${list ? "is-on" : ""}`} aria-pressed={list} onClick={() => setList(true)}><List size={16} /> List</button>
          {pins.length > 0 && <button className={`btn btn--outline btn--sm ${showMap ? "is-on" : ""}`} aria-pressed={showMap} onClick={() => setShowMap(!showMap)}><MapIcon size={16} /> Map</button>}
        </div>
      </div>
<<<<<<< HEAD
      {areaBounds && <p className="muted">Showing only listings inside the selected map area. <button type="button" className="link-btn" onClick={() => setAreaBounds(null)}>Clear area</button></p>}
      {showMap && pins.length > 0 && <div className="card" style={{ marginBottom: 16 }}><PropertyMap pins={pins} height={420} label="Map of search results" highlightId={hoverId} onPinClick={setHoverId} onSearchArea={setAreaBounds} areaActive={!!areaBounds} onClearArea={() => setAreaBounds(null)} /></div>}
      {API_ENABLED && remote.loading && !results.length ? <SkeletonCards list={list} count={list ? 4 : 6} /> : shown.length ? <div className={`grid ${list ? "grid--list" : "grid--cards"}`}>{shown.map((p, i) => <PropertyCard key={p.id} priority={i < 2} property={p} layout={list ? "list" : "grid"} onHover={setHoverId} linked={hoverId === p.id} />)}</div>
=======
      {showMap && pins.length > 0 && <div className="card" style={{ marginBottom: 16 }}><PropertyMap pins={pins} height={420} label="Map of search results" /></div>}
      {results.length ? <div className={`grid ${list ? "grid--list" : "grid--cards"}`}>{results.map((p, i) => <PropertyCard key={p.id} priority={i < 2} property={p} layout={list ? "list" : "grid"} />)}</div>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        : <div className="card empty"><h3>No exact matches found</h3><p>Nothing in the current listings fits every filter. Try raising the budget, choosing a different or no location, or lowering the number of bedrooms.</p><Button onClick={reset}>Reset filters</Button></div>}
    </div></section>
  );
}
