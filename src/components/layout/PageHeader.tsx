import { Fragment, isValidElement, type ReactNode } from "react";
import { TextReveal } from "@/components/motion/TextReveal";

/** Plain-text titles (a string, or a fragment holding one string) reveal word by word. Anything richer renders as given. */
function plainText(title: ReactNode): string | null {
  if (typeof title === "string") return title;
  if (isValidElement<{ children?: ReactNode }>(title) && title.type === Fragment && typeof title.props.children === "string") return title.props.children;
  return null;
}

export function PageHeader({ title, intro }: { title: ReactNode; intro: string; eyebrow?: string }) {
  const text = plainText(title);
  return <header className="page-header"><div className="wrap"><h1>{text ? <TextReveal text={text} /> : title}</h1><p className="lead">{intro}</p></div></header>;
}
