import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "dark" | "accent" | "outline" | "light";
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; small?: boolean; href?: string; children: ReactNode; full?: boolean }

export function Button({ variant = "dark", small, href, children, full, className = "", ...rest }: Props) {
  const cls = `btn btn--${variant} ${small ? "btn--sm" : ""} ${full ? "btn--full" : ""} ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}
