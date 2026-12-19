"use client";
import Link from "next/link";
import Image from "next/image";
import { Bath, BedDouble, Maximize, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import type { Property } from "@/types";
import { formatMoney } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { loginUrl, withIntent } from "@/lib/auth";
import { Tag } from "@/components/ui/Tag";
import { API_ENABLED } from "@/lib/api";
import { LikeButton } from "@/components/motion/LikeButton";
import { useTilt } from "@/components/motion/useTilt";
import { useToast } from "@/components/providers/ToastProvider";

export function PropertyCard({ property: p, layout = "grid", actions, priority = false, badge, footer, showSave = true, onHover, linked = false }: { property: Property; layout?: "grid" | "list"; actions?: React.ReactNode; priority?: boolean; badge?: React.ReactNode; footer?: React.ReactNode; showSave?: boolean; onHover?: (id: Property["id"] | null) => void; linked?: boolean }) {
  const { isSaved, toggle } = useSavedProperties();
  const on = isSaved(p.id);
  const router = useRouter();
  const { user } = useCurrentUser();
  const tilt = useTilt(5);
  const toast = useToast();
  // Saving needs an account: send visitors to Login and finish the save afterwards.
  const onHeart = () => {
    if (!user) { router.push(loginUrl(withIntent(window.location.pathname + window.location.search, "save", p.id))); return; }
    toggle(p.id);
    toast(on ? { tone: "info", title: "Removed from saved", action: { label: "Undo", onClick: () => toggle(p.id) } } : { tone: "success", title: "Saved to your shortlist", action: { label: "View", onClick: () => router.push("/saved-properties") } });
  };
  return (
    <motion.article id={`property-${p.id}`} {...(layout === "grid" ? tilt : {})} className={`card card--hover property-card property-card--${layout} ${linked ? "is-linked" : ""}`} onMouseEnter={() => onHover?.(p.id)} onMouseLeave={() => onHover?.(null)} onFocus={() => onHover?.(p.id)} onBlur={() => onHover?.(null)}>
      <div className="property-card__media">
        {p.image ? <Image src={p.image} alt={p.alt} width={800} height={600} priority={priority} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" /> : <div className="property-card__placeholder" role="img" aria-label="No image added yet">No image yet</div>}
        <span className="property-card__area">{p.area}</span>
        {showSave && <LikeButton on={on && !!user} label={on && user ? `Remove ${p.title} from saved` : `Save ${p.title}`} onClick={onHeart} />}
      </div>
      <div className="property-card__body">
        <h3><Link href={`/property/${p.id}`}>{p.title}</Link></h3>
        <div className="card-tags"><Tag>{p.type} for {p.mode === "Rent" ? "rent" : "sale"}</Tag>{p.source === "user" && <Tag tone="warn">{API_ENABLED ? "Seller listing" : "Seller listing (demo)"}</Tag>}{badge}</div>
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
    </motion.article>
  );
}
