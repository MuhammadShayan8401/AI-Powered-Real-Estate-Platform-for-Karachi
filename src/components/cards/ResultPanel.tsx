import type { ReactNode } from "react";
export function ResultPanel({ title, children, empty }: { title?: string; children?: ReactNode; empty?: string }) {
  return (
    <section className="card result-panel" aria-live="polite">
      {title && <div className="eyebrow">{title}</div>}
      {children ?? <p className="muted">{empty ?? "Your result appears here."}</p>}
    </section>
  );
}
