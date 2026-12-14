import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ComparisonView } from "@/features/comparison/ComparisonView";

export const metadata: Metadata = { title: "Area Comparison" };
export default function ComparisonPage() {
  return (<><PageHeader eyebrow="Area comparison" title={<>Two areas, <em>one</em> clear picture</>} intro="Compare up to four Karachi areas on price, rent, growth and location factors." /><ComparisonView /></>);
}
