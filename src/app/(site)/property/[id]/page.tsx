import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { PropertyDetail } from "@/features/property/PropertyDetail";
import { ListingDetailLoader } from "@/features/property/ListingDetailLoader";
import { PROPERTIES, getProperty } from "@/data/properties";
import { USER_ID_PREFIX } from "@/lib/listings";

type Params = Promise<{ id: string }>;
export function generateStaticParams() { return PROPERTIES.map((p) => ({ id: String(p.id) })); }
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = /^\d+$/.test(id) ? getProperty(Number(id)) : undefined;
  return { title: p ? p.title : "Property" };
}
export default async function PropertyPage({ params }: { params: Params }) {
  const { id } = await params;
  if (id.startsWith(USER_ID_PREFIX) && /^[a-z0-9-]+$/.test(id)) return <ListingDetailLoader id={id} />; // seller demo listing (browser storage)
  const p = /^\d+$/.test(id) ? getProperty(Number(id)) : undefined;
  if (!p) notFound();
  return (<><PageHeader eyebrow={`${p.type} · ${p.area}`} title={p.title} intro="Sample listing for demonstration. Prices and details are illustrative." /><PropertyDetail property={{ ...p, source: "sample" }} /></>);
}
