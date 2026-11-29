import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { SearchView } from "@/features/search/SearchView";
import { isAreaName } from "@/data/areas";

export const metadata: Metadata = { title: "AI Smart Property Search" };
type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function SearchPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const area = one(sp.area) ?? null;
  const type = one(sp.type), mode = one(sp.mode), max = one(sp.max), min = one(sp.min), q = one(sp.q), view = one(sp.view);
  return (<><PageHeader eyebrow="AI smart search" title={<>Find your <em>next</em> address</>} intro="Describe what you want in a normal sentence, or set filters yourself." />
    <SearchView key={`${view}${q}${area}${type}${mode}${max}${min}`} initial={{ view: view === "filter" ? "filter" : view === "smart" ? "smart" : undefined, q: q?.slice(0, 300), area: isAreaName(area) ? area : undefined, type: ["House", "Apartment", "Plot"].includes(type ?? "") ? type : undefined, mode: ["Buy", "Rent"].includes(mode ?? "") ? mode : undefined, min: min && /^\d+$/.test(min) ? min : undefined, max: max && /^\d+$/.test(max) ? max : undefined }} /></>);
}
