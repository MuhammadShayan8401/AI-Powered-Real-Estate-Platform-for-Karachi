import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { LocationView } from "@/features/location/LocationView";
import { isAreaName } from "@/data/areas";

export const metadata: Metadata = { title: "AI Location Score" };
export default async function LocationPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  return (<><PageHeader eyebrow="AI location score" title={<>How well does an area <em>live</em>?</>} intro="Six factors, scored 0 to 10 for each Karachi neighbourhood." /><LocationView initialArea={isAreaName(area ?? null) ? (area as string) : "DHA"} /></>);
}
