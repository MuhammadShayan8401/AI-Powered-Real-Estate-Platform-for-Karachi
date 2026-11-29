import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { DevelopmentView } from "@/features/development/DevelopmentView";

export const metadata: Metadata = { title: "AI Future Development Predictor" };
export default function DevelopmentPage() {
  return (<><PageHeader eyebrow="AI future development predictor" title={<>What is <em>coming</em> next?</>} intro="A framework for weighing infrastructure impact on an area, ready for verified project data." /><DevelopmentView /></>);
}
