import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { LocationView } from "@/features/location/LocationView";
import { isAreaName } from "@/data/areas";

export const metadata: Metadata = { title: "Location Score" };
export default async function LocationPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  return (<><PageHeader title={<>How well does an area live?</>} intro="Six factors, scored 0 to 10." /><LocationView initialArea={isAreaName(area ?? null) ? (area as string) : "DHA"} /></>);
}
