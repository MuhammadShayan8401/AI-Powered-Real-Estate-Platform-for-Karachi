import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PriceCheckView } from "@/features/price-check/PriceCheckView";

<<<<<<< HEAD
export const metadata: Metadata = { title: "Listing Price Check" };
export default function PriceCheckPage() {
  return (<><PageHeader eyebrow="Listing price check" title={<>Is the asking price <em>fair</em>?</>} intro="Enter listing details to get an illustrative fair range and a verdict." /><PriceCheckView /></>);
=======
export const metadata: Metadata = { title: "AI Listing Price Check" };
export default function PriceCheckPage() {
  return (<><PageHeader eyebrow="AI listing price check" title={<>Is the asking price <em>fair</em>?</>} intro="Enter listing details to get an illustrative fair range and a verdict." /><PriceCheckView /></>);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
