import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { DevelopmentView } from "@/features/development/DevelopmentView";

export const metadata: Metadata = { title: "Future Development Predictor" };
export default function DevelopmentPage() {
  return (<><PageHeader title={<>What is coming next?</>} intro="How infrastructure can shape an area." /><DevelopmentView /></>);
}
