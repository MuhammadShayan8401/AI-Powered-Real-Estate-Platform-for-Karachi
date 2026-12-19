import type { ReactNode } from "react";

/** Plain wrapper. Content is shown as the page loads, with no fade or slide on scroll. */
export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
