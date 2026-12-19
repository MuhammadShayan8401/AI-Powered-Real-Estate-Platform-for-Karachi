import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PriceCheckView } from "@/features/price-check/PriceCheckView";

export const metadata: Metadata = { title: "Listing Price Check" };
export default function PriceCheckPage() {
  return (<><PageHeader title={<>Is the asking price fair?</>} intro="Get a fair range and a verdict." /><PriceCheckView /></>);
}
