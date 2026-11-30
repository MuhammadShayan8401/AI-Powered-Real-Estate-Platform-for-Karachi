import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PriceCheckView } from "@/features/price-check/PriceCheckView";

export const metadata: Metadata = { title: "AI Listing Price Check" };
export default function PriceCheckPage() {
  return (<><PageHeader eyebrow="AI listing price check" title={<>Is the asking price <em>fair</em>?</>} intro="Enter listing details to get an illustrative fair range and a verdict." /><PriceCheckView /></>);
}
