"use client";
import Image from "next/image";
<<<<<<< HEAD
import { Lightbox } from "@/components/ui/Lightbox";
import { PrintButton } from "@/components/ui/PrintButton";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Property } from "@/types";
import { getArea, averageScore } from "@/data/areas";
import { formatMoney, formatPkr } from "@/lib/format";
import { KEYS, readJson, writeJson } from "@/lib/storage";
import { useSavedProperties } from "@/hooks/useSavedProperties";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { loginUrl, withIntent } from "@/lib/auth";
import { OPEN_CONTACT_EVENT } from "@/components/layout/IntentHandler";
import { AreaOutlook } from "./AreaOutlook";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Tag } from "@/components/ui/Tag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ListingDetailsPanel } from "./ListingDetailsPanel";
import { ContactSellerModal } from "./ContactSellerModal";
import { NearbyMap } from "./NearbyMap";
import { API_ENABLED } from "@/lib/api";

export function PropertyDetail({ property: p, banner }: { property: Property; banner?: ReactNode }) {
  const { isSaved, toggle } = useSavedProperties();
  const [active, setActive] = useState(0);
  const [contact, setContact] = useState(false);
  const router = useRouter();
  const { user: account } = useCurrentUser();
  const here = () => window.location.pathname + window.location.search;
  // Saving and contacting need an account; visitors go to Login and return to finish the action.
  const onSave = () => { if (account) toggle(p.id); else router.push(loginUrl(withIntent(here(), "save", p.id))); };
  const onContact = () => { if (account) setContact(true); else router.push(loginUrl(withIntent(here(), "contact", p.id))); };
  useEffect(() => { const open = (e: Event) => { if (String((e as CustomEvent).detail) === String(p.id)) setContact(true); }; window.addEventListener(OPEN_CONTACT_EVENT, open); return () => window.removeEventListener(OPEN_CONTACT_EVENT, open); }, [p.id]);
  const area = getArea(p.area);
  const user = p.source === "user";
  const images = p.images && p.images.length ? p.images : [p.image];
<<<<<<< HEAD
  const [zoom, setZoom] = useState(false);
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  useEffect(() => { const v = readJson<(number | string)[]>(KEYS.viewed, []); writeJson(KEYS.viewed, [p.id, ...(Array.isArray(v) ? v : []).filter((x) => x !== p.id)].slice(0, 10)); }, [p.id]);
  return (
    <section className="section section--top"><div className="wrap">
      {banner}
      <div className="split">
        <div className="gallery">
<<<<<<< HEAD
          <Lightbox images={images.filter(Boolean)} index={active} alt={p.alt} open={zoom} onClose={() => setZoom(false)} onIndex={setActive} />
          {images[active] && <button type="button" className="gallery__main" onClick={() => setZoom(true)} aria-label="Open photo viewer"><Image className="split__image split__image--wide" src={images[active]} alt={`${p.alt} (photo ${active + 1} of ${images.length})`} width={1200} height={900} priority sizes="(max-width: 900px) 100vw, 50vw" /></button>}
=======
          {images[active] && <Image className="split__image split__image--wide" src={images[active]} alt={`${p.alt} (photo ${active + 1} of ${images.length})`} width={1200} height={900} priority sizes="(max-width: 900px) 100vw, 50vw" />}
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          {images.length > 1 && <ul className="gallery__thumbs" aria-label="Property photos">{images.map((src, i) => <li key={i}><button className={i === active ? "is-on" : ""} aria-label={`Show photo ${i + 1}`} aria-pressed={i === active} onClick={() => setActive(i)}><Image src={src} alt="" width={120} height={90} /></button></li>)}</ul>}
        </div>
        <div>
          <div className="card-tags"><Tag>{p.type} · {p.mode}</Tag><Tag tone={user ? "warn" : "neutral"}>{user ? (API_ENABLED ? "Seller listing" : "Seller listing (demo)") : "Sample listing"}</Tag>{p.status && p.status !== "Approved" && <StatusBadge status={p.status} />}</div>
          <h2 className="h2">{formatMoney(p.price)}{p.mode === "Rent" ? " / month" : ""}</h2>
          <p className="lead">{p.area} sample area rate: {formatPkr(area.ratePerSqYd)} per sq yd · overall location score {averageScore(area).toFixed(1)}/10 (illustrative).</p>
          <Notice>{user ? (API_ENABLED ? "Prices and details are entered by the seller and are not verified." : "Demo listing submitted in this browser; prices and details are entered by the seller and are not verified.") : undefined}</Notice>
          <div className="button-row">
            <Button variant="accent" onClick={onSave}>{account && isSaved(p.id) ? "Remove from saved" : "Save property"}</Button>
            {user ? <Button variant="outline" onClick={onContact}>Contact seller</Button> : <Button variant="outline" href="/price-check">Check this price</Button>}
            <Button variant="outline" href={`/location-score?area=${encodeURIComponent(p.area)}`}>Location score</Button>
<<<<<<< HEAD
            <PrintButton label="Print listing" />
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
          </div>
          {!user && <p className="muted">This is a sample listing, so there is no seller to contact.</p>}
        </div>
      </div>
      {user && <div className="card details-card"><ListingDetailsPanel property={p} /></div>}
      <NearbyMap property={p} />
      <AreaOutlook area={p.area} />
      {user && <ContactSellerModal property={p} open={contact} onClose={() => setContact(false)} />}
    </div></section>
  );
}
