import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ForecastView } from "@/features/forecast/ForecastView";

export const metadata: Metadata = { title: "Property Price Prediction" };
export default function ForecastPage() {
  return (<><PageHeader eyebrow="Property price prediction" title={<>Where might value <em>go</em>?</>} intro="A 1, 3 and 5-year outlook." /><ForecastView /></>);
}
