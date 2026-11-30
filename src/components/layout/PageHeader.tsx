import type { ReactNode } from "react";
export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro: string }) {
  return <header className="page-header"><div className="wrap"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="lead">{intro}</p></div></header>;
}
