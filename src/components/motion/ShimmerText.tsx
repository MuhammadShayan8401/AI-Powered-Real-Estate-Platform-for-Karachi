import type { ReactNode } from "react";

/** Text with a light sweeping across it. For short "working on it" labels (Estimating…, Thinking…). */
export function ShimmerText({ children }: { children: ReactNode }) {
  return <span className="shimmer-text">{children}</span>;
}
