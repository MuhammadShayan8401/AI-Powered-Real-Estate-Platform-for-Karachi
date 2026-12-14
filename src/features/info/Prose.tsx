import type { ReactNode } from "react";

/** Shared shell for text-only pages (About, Terms, Privacy). Uses the existing section, card and typography styles. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <section className="section section--top">
      <div className="wrap wrap--narrow"><div className="card prose">{children}</div></div>
    </section>
  );
}

export function ProseSection({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2 className="h3">{title}</h2>{children}</section>;
}
