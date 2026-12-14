import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ComparisonView } from "@/features/comparison/ComparisonView";

<<<<<<< HEAD
export const metadata: Metadata = { title: "Area Comparison" };
export default function ComparisonPage() {
  return (<><PageHeader eyebrow="Area comparison" title={<>Two areas, <em>one</em> clear picture</>} intro="Compare up to four Karachi areas on price, rent, growth and location factors." /><ComparisonView /></>);
=======
export const metadata: Metadata = { title: "AI Area Comparison" };
export default function ComparisonPage() {
  return (<><PageHeader eyebrow="AI area comparison" title={<>Two areas, <em>one</em> clear picture</>} intro="Compare up to four Karachi areas on price, rent, growth and location factors." /><ComparisonView /></>);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
