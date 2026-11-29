"use client";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useListings } from "@/hooks/useListings";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAdminSession } from "@/hooks/useAdminSession";
import { isOwner, listingToProperty } from "@/lib/listings";
import { PropertyDetail } from "./PropertyDetail";

/** Detail page for seller listings (they live in browser storage, so they are resolved on the client). */
export function ListingDetailLoader({ id }: { id: string }) {
  const { listings, ready } = useListings();
  const { user, ready: userReady } = useCurrentUser();
  const { admin, ready: adminReady } = useAdminSession();
  if (!ready || !userReady || !adminReady) return <><PageHeader eyebrow="Property" title="Loading…" intro="Fetching the listing from this browser." /><section className="section section--top"><div className="wrap"><div className="card empty" aria-busy="true">Loading…</div></div></section></>;
  const l = listings.find((x) => x.id === id);
  const allowed = l && (l.status === "Approved" || isOwner(l, user?.email) || !!admin);
  if (!l || !allowed) return <><PageHeader eyebrow="Property" title="Listing not available" intro="It may have been removed, is awaiting approval, or was created in another browser." /><section className="section section--top"><div className="wrap"><div className="card empty"><p>Seller listings are demo records stored only in the browser where they were created.</p><Button href="/search">Back to search</Button></div></div></section></>;
  const p = listingToProperty(l);
  return <>
    <PageHeader eyebrow={`${l.type} · ${l.area}`} title={l.title} intro="Seller-submitted demo listing. Details are entered by the seller and are not verified." />
    <PropertyDetail property={p} banner={l.status !== "Approved" ? <Notice>This listing is <strong>{l.status}</strong> and is not visible to the public. Only the seller and administrators can see this page.{l.rejectionReason ? ` Reason: ${l.rejectionReason}` : ""}</Notice> : undefined} />
  </>;
}
