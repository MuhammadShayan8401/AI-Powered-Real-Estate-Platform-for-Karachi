import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { InvestmentView } from "@/features/investment/InvestmentView";

export const metadata: Metadata = { title: "Investment Analysis" };
export default function InvestmentPage() {
  return (<><PageHeader title={<>Will it pay for itself?</>} intro="Enter your numbers." /><InvestmentView /></>);
}
