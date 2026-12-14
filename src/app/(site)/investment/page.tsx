import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { InvestmentView } from "@/features/investment/InvestmentView";

<<<<<<< HEAD
export const metadata: Metadata = { title: "Investment Analysis" };
export default function InvestmentPage() {
  return (<><PageHeader eyebrow="Investment analysis" title={<>Will it <em>pay</em> for itself?</>} intro="Enter your numbers; every figure below is calculated live." /><InvestmentView /></>);
=======
export const metadata: Metadata = { title: "AI Investment Analysis" };
export default function InvestmentPage() {
  return (<><PageHeader eyebrow="AI investment analysis" title={<>Will it <em>pay</em> for itself?</>} intro="Enter your numbers; every figure below is calculated live." /><InvestmentView /></>);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
