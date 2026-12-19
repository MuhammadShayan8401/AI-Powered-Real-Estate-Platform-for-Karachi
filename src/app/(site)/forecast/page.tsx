import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ForecastView } from "@/features/forecast/ForecastView";

export const metadata: Metadata = { title: "Property Price Prediction" };
export default function ForecastPage() {
  return (<><PageHeader title={<>Where might value go?</>} intro="A 1, 3 and 5-year outlook." /><ForecastView /></>);
}
