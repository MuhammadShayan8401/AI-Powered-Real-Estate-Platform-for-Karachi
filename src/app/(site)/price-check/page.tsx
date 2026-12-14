import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PriceCheckView } from "@/features/price-check/PriceCheckView";

export const metadata: Metadata = { title: "Listing Price Check" };
export default function PriceCheckPage() {
  return (<><PageHeader eyebrow="Listing price check" title={<>Is the asking price <em>fair</em>?</>} intro="Get a fair range and a verdict." /><PriceCheckView /></>);
}
