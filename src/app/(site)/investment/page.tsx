import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { InvestmentView } from "@/features/investment/InvestmentView";

export const metadata: Metadata = { title: "AI Investment Analysis" };
export default function InvestmentPage() {
  return (<><PageHeader eyebrow="AI investment analysis" title={<>Will it <em>pay</em> for itself?</>} intro="Enter your numbers; every figure below is calculated live." /><InvestmentView /></>);
}
