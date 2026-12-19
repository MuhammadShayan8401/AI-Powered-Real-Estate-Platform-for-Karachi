import Image from "next/image";
import Link from "next/link";

export interface StackItem { id: string | number; title: string; sub?: string; image?: string }

/** A pile of cards that fans out on hover or focus. The whole pile is one link. CSS only (see effects.css). */
export function CardStack({ items, href, label }: { items: readonly StackItem[]; href: string; label: string }) {
  const shown = items.slice(0, 3);
  return (
    <Link href={href} className="card-stack" aria-label={label}>
      {shown.map((it, i) => (
        <span key={it.id} className="card-stack__card" style={{ ["--i" as string]: i, zIndex: shown.length - i }}>
          {it.image ? <Image src={it.image} alt="" width={320} height={220} sizes="220px" /> : <span className="card-stack__blank" />}
          <span className="card-stack__text"><strong>{it.title}</strong>{it.sub && <small>{it.sub}</small>}</span>
        </span>
      ))}
    </Link>
  );
}
