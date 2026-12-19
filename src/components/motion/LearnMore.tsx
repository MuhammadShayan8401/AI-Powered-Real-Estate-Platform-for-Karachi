import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/**
 * "Learn more" affordance. Put it inside a link or button: when that parent is hovered or focused the underline grows
 * and the arrow chip fills while its arrow swaps for a second one. CSS only (see effects.css).
 */
export function LearnMore({ children = "Learn more" }: { children?: ReactNode }) {
  return (
    <span className="learn-more">
      <span className="learn-more__label">{children}</span>
      <span className="learn-more__chip" aria-hidden="true"><ArrowUpRight size={15} /><ArrowUpRight size={15} /></span>
    </span>
  );
}
