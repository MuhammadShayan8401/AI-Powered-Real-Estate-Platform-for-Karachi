import type { ListingFormValues } from "@/lib/listingValidation";
import type { Property } from "@/types";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ListingDetailsPanel } from "@/features/property/ListingDetailsPanel";

export function formToProperty(v: ListingFormValues, images: string[], id = "u-preview"): Property {
  const plot = v.type === "Plot";
  return {
    id, title: v.title.trim(), area: v.area as Property["area"], type: v.type, mode: v.mode, price: Number(v.price), beds: plot ? 0 : Number(v.beds) || 0, baths: plot ? 0 : Number(v.baths) || 0,
    size: Number(v.size), unit: v.unit, image: images[0] ?? "", alt: `${v.title} in ${v.area}`, source: "user", description: v.description.trim(), address: v.address.trim(), landmark: v.landmark.trim(),
    parking: v.parking, furnished: plot ? "Not applicable" : v.furnished, images, seller: { name: v.sellerName.trim(), phone: v.phone.trim(), email: v.email.trim() },
  };
}

/** Read-only preview of the card and detail page the seller is about to submit. */
export function ListingPreview({ values, images }: { values: ListingFormValues; images: string[] }) {
  const p = formToProperty(values, images);
  return (
    <div className="listing-preview">
      <div className="listing-preview__card" inert aria-hidden="true"><PropertyCard property={p} showSave={false} badge={<StatusBadge status="Pending Approval" />} actions={<span />} /></div>
      <div className="card details-card">
        {images.length > 1 && <ul className="image-picker__grid" aria-label="Photos">{images.map((src, i) => <li key={i}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={`Photo ${i + 1}`} /></li>)}</ul>}
        <ListingDetailsPanel property={p} />
      </div>
    </div>
  );
}
