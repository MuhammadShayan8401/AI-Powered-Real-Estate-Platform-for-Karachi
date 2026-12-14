"use client";
import Link from "next/link";
import { useState } from "react";
import { PropertyCard } from "@/components/cards/PropertyCard";
import { StatCard } from "@/components/cards/StatCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
<<<<<<< HEAD
import { SkeletonCards } from "@/components/ui/Skeleton";
=======
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useListings, type ListingFields } from "@/hooks/useListings";
import { canEdit, canMarkClosed, closedStatusFor, isOwner, listingToProperty } from "@/lib/listings";
import { API_ENABLED } from "@/lib/api";
import type { ActionResult } from "@/hooks/listingTypes";
import type { UserListing } from "@/types";

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" }) : "—");

export function MyPropertiesView() {
  const { user } = useCurrentUser();
  const { listings, ready, remove, markClosed, save } = useListings("mine");
  const [confirm, setConfirm] = useState<UserListing | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  if (!user) return null;
  const actor = { email: user.email, role: user.role };
  const mine = listings.filter((l) => isOwner(l, user.email));
  const count = (...s: string[]) => mine.filter((l) => s.includes(l.status)).length;
  const report = async (pending: Promise<ActionResult>, ok: string) => { const res = await pending; setMsg(res.ok ? { tone: "success", text: ok } : { tone: "error", text: res.error }); };

  const submitDraft = (l: UserListing) => {
    const { id, status, ownerEmail, createdAt, updatedAt, submittedAt, moderatedAt, rejectionReason, ...fields } = l; void id; void status; void ownerEmail; void createdAt; void updatedAt; void submittedAt; void moderatedAt; void rejectionReason;
    if (!fields.images.length || fields.description.length < 20) { setMsg({ tone: "error", text: "Complete the draft (description and at least one image) before submitting. Use Edit." }); return; }
    void report(save(fields as ListingFields, actor, true, l.id), "Draft submitted for approval.");
  };

  return (
    <div>
      <div className="mp-head"><h2 className="h3">My Properties</h2><Button variant="accent" href="/post-property">Post an Ad</Button></div>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Notice>{API_ENABLED ? "An administrator approves each listing before it appears in search." : "Local frontend demo: these listings live only in this browser. An admin approves them before they appear in search."}</Notice>
      <div className="grid grid--stats-sm">
        <StatCard label="Total submitted" value={mine.length} /><StatCard label="Pending approval" value={count("Pending Approval")} /><StatCard label="Approved" value={count("Approved")} />
        <StatCard label="Rejected" value={count("Rejected")} /><StatCard label="Sold / Rented" value={count("Sold", "Rented")} /><StatCard label="Drafts" value={count("Draft")} />
      </div>
<<<<<<< HEAD
      {!ready ? <SkeletonCards count={3} /> : mine.length === 0 ? (
=======
      {!ready ? <div className="card empty" aria-busy="true">Loading…</div> : mine.length === 0 ? (
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        <div className="card empty"><h3>You have not posted any properties yet</h3><p>Add a listing and an admin will review it before it appears in search.</p><Button variant="accent" href="/post-property">Post your first ad</Button></div>
      ) : (
        <div className="grid grid--cards">{mine.map((l) => (
          <PropertyCard key={l.id} property={listingToProperty(l)} showSave={false} badge={<StatusBadge status={l.status} />} actions={<Link className="btn btn--outline btn--sm" href={`/property/${l.id}`}>View</Link>}
            footer={<div className="mp-card">
              <p className="muted">{l.status === "Draft" ? `Draft saved ${fmtDate(l.updatedAt)}` : `Submitted ${fmtDate(l.submittedAt ?? l.createdAt)}`}</p>
              {l.status === "Rejected" && <><button className="link-btn" aria-expanded={reasonId === l.id} onClick={() => setReasonId(reasonId === l.id ? null : l.id)}>View rejection reason</button>{reasonId === l.id && <Notice tone="error">{l.rejectionReason ?? "No reason was given."}</Notice>}</>}
              <div className="card-actions">
                {canEdit(l.status) && <Link className="btn btn--outline btn--sm" href={`/post-property?edit=${l.id}`}>Edit</Link>}
                {l.status === "Draft" && <button className="btn btn--accent btn--sm" onClick={() => submitDraft(l)}>Submit</button>}
                {canMarkClosed(l.status) && <button className="btn btn--outline btn--sm" onClick={() => void report(markClosed(l.id, actor), `Marked as ${closedStatusFor(l.mode)}.`)}>Mark as {closedStatusFor(l.mode)}</button>}
                <button className="btn btn--outline btn--sm" onClick={() => setConfirm(l)}>Delete</button>
              </div>
            </div>} />))}
        </div>)}
      <Modal open={!!confirm} title="Delete this listing?" onClose={() => setConfirm(null)}>
        <p>“{confirm?.title}” will be removed{API_ENABLED ? "" : " from this browser"} and from public results. This cannot be undone.</p>
        <div className="button-row"><Button variant="accent" onClick={() => { if (confirm) void report(remove(confirm.id, actor), "Listing deleted."); setConfirm(null); }}>Delete listing</Button><Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button></div>
      </Modal>
    </div>
  );
}
