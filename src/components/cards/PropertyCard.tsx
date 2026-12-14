"use client";
import Link from "next/link";
<<<<<<< HEAD
import { motion } from "framer-motion";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import Image from "next/image";
import { Bath, BedDouble, Heart, Maximize, MapPin } from "lucide-react";
import type { Property } from "@/types";
import { formatMoney } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { loginUrl, withIntent } from "@/lib/auth";
import { Tag } from "@/components/ui/Tag";
import { API_ENABLED } from "@/lib/api";

<<<<<<< HEAD
export function PropertyCard({ property: p, layout = "grid", actions, priority = false, badge, footer, showSave = true, onHover, linked = false }: { property: Property; layout?: "grid" | "list"; actions?: React.ReactNode; priority?: boolean; badge?: React.ReactNode; footer?: React.ReactNode; showSave?: boolean; onHover?: (id: Property["id"] | null) => void; linked?: boolean }) {
=======
export function PropertyCard({ property: p, layout = "grid", actions, priority = false, badge, footer, showSave = true }: { property: Property; layout?: "grid" | "list"; actions?: React.ReactNode; priority?: boolean; badge?: React.ReactNode; footer?: React.ReactNode; showSave?: boolean }) {
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const { isSaved, toggle } = useSavedProperties();
  const on = isSaved(p.id);
  const router = useRouter();
  const { user } = useCurrentUser();
  // Saving needs an account: send visitors to Login and finish the save afterwards.
  const onHeart = () => { if (user) toggle(p.id); else router.push(loginUrl(withIntent(window.location.pathname + window.location.search, "save", p.id))); };
  return (
<<<<<<< HEAD
    <motion.article initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} whileHover={{ y: -5 }} transition={{ duration: 0.45 }} id={`property-${p.id}`} className={`card card--hover property-card property-card--${layout} ${linked ? "is-linked" : ""}`} onMouseEnter={() => onHover?.(p.id)} onMouseLeave={() => onHover?.(null)} onFocus={() => onHover?.(p.id)} onBlur={() => onHover?.(null)}>
=======
    <article className={`card card--hover property-card property-card--${layout}`}>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      <div className="property-card__media">
        {p.image ? <Image src={p.image} alt={p.alt} width={800} height={600} priority={priority} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" /> : <div className="property-card__placeholder" role="img" aria-label="No image added yet">No image yet</div>}
        <span className="property-card__area">{p.area}</span>
        {showSave && <button className="heart" aria-pressed={on && !!user} aria-label={on && user ? `Remove ${p.title} from saved` : `Save ${p.title}`} onClick={onHeart}>
          <Heart size={20} fill={on && user ? "currentColor" : "none"} />
        </button>}
      </div>
      <div className="property-card__body">
        <div className="card-tags"><Tag>{p.type} · {p.mode}</Tag>{p.source === "user" && <Tag tone="warn">{API_ENABLED ? "Seller listing" : "Seller listing (demo)"}</Tag>}{badge}</div>
        <h3><Link href={`/property/${p.id}`}>{p.title}</Link></h3>
        <ul className="meta">
          <li><MapPin size={14} />{p.area}</li>
          {p.beds > 0 && <li><BedDouble size={14} />{p.beds} bed</li>}
          {p.baths > 0 && <li><Bath size={14} />{p.baths} bath</li>}
          <li><Maximize size={14} />{p.size.toLocaleString()} {p.unit}</li>
        </ul>
        <div className="property-card__foot">
          <strong className="price">{formatMoney(p.price)}{p.mode === "Rent" ? "/mo" : ""}</strong>
          {actions ?? <Link className="btn btn--outline btn--sm" href={`/property/${p.id}`}>View</Link>}
        </div>
        {footer}
      </div>
<<<<<<< HEAD
    </motion.article>
=======
    </article>
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  );
}
