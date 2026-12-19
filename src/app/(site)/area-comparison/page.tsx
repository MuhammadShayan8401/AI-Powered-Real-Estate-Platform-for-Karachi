import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ComparisonView } from "@/features/comparison/ComparisonView";

export const metadata: Metadata = { title: "Area Comparison" };
export default function ComparisonPage() {
  return (<><PageHeader title={<>Two areas, one clear picture</>} intro="Compare up to four areas." /><ComparisonView /></>);
}
