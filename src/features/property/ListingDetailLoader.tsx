"use client";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
<<<<<<< HEAD
import { SkeletonDetail } from "@/components/ui/Skeleton";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { useListings } from "@/hooks/useListings";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAdminSession } from "@/hooks/useAdminSession";
import { isOwner, listingToProperty } from "@/lib/listings";
import { API_ENABLED } from "@/lib/api";
import { useRemoteProperty } from "@/hooks/useRemoteProperty";
import { PropertyDetail } from "./PropertyDetail";

/** Detail page for seller listings (they live in browser storage, so they are resolved on the client). */
export function ListingDetailLoader({ id }: { id: string }) { return API_ENABLED ? <ApiListingDetail id={id} /> : <LocalListingDetail id={id} />; }

/** Backend mode: the API decides who may see the listing (approved = everyone; otherwise owner or admin). */
function ApiListingDetail({ id }: { id: string }) {
  const { admin, ready: adminReady } = useAdminSession();
  const { property: p, ready, error } = useRemoteProperty(id, !!admin);
<<<<<<< HEAD
  if (!ready || !adminReady) return <><PageHeader eyebrow="Property" title="Loading…" intro="Fetching the listing." /><section className="section section--top"><div className="wrap"><SkeletonDetail /></div></section></>;
=======
  if (!ready || !adminReady) return <><PageHeader eyebrow="Property" title="Loading…" intro="Fetching the listing." /><section className="section section--top"><div className="wrap"><div className="card empty" aria-busy="true">Loading…</div></div></section></>;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  if (!p) return <><PageHeader eyebrow="Property" title="Listing not available" intro="It may have been removed or is awaiting approval." /><section className="section section--top"><div className="wrap"><div className="card empty"><p>{error ?? "This listing is not available."}</p><Button href="/search">Back to search</Button></div></div></section></>;
  return <>
    <PageHeader eyebrow={`${p.type} · ${p.area}`} title={p.title} intro={p.source === "sample" ? "Sample listing for demonstration. Prices and details are illustrative." : "Seller-submitted listing. Details are entered by the seller and are not verified."} />
    <PropertyDetail property={p} banner={p.status && p.status !== "Approved" ? <Notice>This listing is <strong>{p.status}</strong> and is not visible to the public. Only the seller and administrators can see this page.</Notice> : undefined} />
  </>;
}

function LocalListingDetail({ id }: { id: string }) {
  const { listings, ready } = useListings();
  const { user, ready: userReady } = useCurrentUser();
  const { admin, ready: adminReady } = useAdminSession();
<<<<<<< HEAD
  if (!ready || !userReady || !adminReady) return <><PageHeader eyebrow="Property" title="Loading…" intro="Fetching the listing from this browser." /><section className="section section--top"><div className="wrap"><SkeletonDetail /></div></section></>;
=======
  if (!ready || !userReady || !adminReady) return <><PageHeader eyebrow="Property" title="Loading…" intro="Fetching the listing from this browser." /><section className="section section--top"><div className="wrap"><div className="card empty" aria-busy="true">Loading…</div></div></section></>;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
  const l = listings.find((x) => x.id === id);
  const allowed = l && (l.status === "Approved" || isOwner(l, user?.email) || !!admin);
  if (!l || !allowed) return <><PageHeader eyebrow="Property" title="Listing not available" intro="It may have been removed, is awaiting approval, or was created in another browser." /><section className="section section--top"><div className="wrap"><div className="card empty"><p>Seller listings are demo records stored only in the browser where they were created.</p><Button href="/search">Back to search</Button></div></div></section></>;
  const p = listingToProperty(l);
  return <>
    <PageHeader eyebrow={`${l.type} · ${l.area}`} title={l.title} intro="Seller-submitted demo listing. Details are entered by the seller and are not verified." />
    <PropertyDetail property={p} banner={l.status !== "Approved" ? <Notice>This listing is <strong>{l.status}</strong> and is not visible to the public. Only the seller and administrators can see this page.{l.rejectionReason ? ` Reason: ${l.rejectionReason}` : ""}</Notice> : undefined} />
  </>;
}
