import type { AnchorHTMLAttributes } from "react";
export default function Link({ href, children, prefetch, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  void prefetch;
  return <a href={String(href)} {...rest}>{children}</a>;
}
