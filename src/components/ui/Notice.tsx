import type { ReactNode } from "react";
import { DEMO_NOTICE } from "@/data/site";

type Tone = "demo" | "error" | "success";
export function Notice({ tone = "demo", children }: { tone?: Tone; children?: ReactNode }) {
  return <div className={`notice notice--${tone}`} role={tone === "error" ? "alert" : "note"}>{children ?? DEMO_NOTICE}</div>;
}
