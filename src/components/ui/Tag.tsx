import type { ReactNode } from "react";
type Tone = "neutral" | "good" | "bad" | "warn";
export function Tag({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`tag tag--${tone}`}>{children}</span>;
}
export const verdictTone = (v: string): Tone => (v === "Fair price" ? "good" : v === "Overpriced" ? "bad" : "warn");
