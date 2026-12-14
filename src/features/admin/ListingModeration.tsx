"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextArea } from "@/components/forms/Field";
import { ListingDetailsPanel } from "@/features/property/ListingDetailsPanel";
import { useListings, type Actor } from "@/hooks/useListings";
import { listingToProperty } from "@/lib/listings";
import { formatMoney } from "@/lib/format";
import { API_ENABLED } from "@/lib/api";

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" }) : "—");

/** Admin review of seller submissions. Local simulation: it only changes this browser's demo storage. */
export function ListingModeration({ actor }: { actor: Actor }) {
  const { listings, ready, moderate, remove } = useListings("admin");
  const [view, setView] = useState<"pending" | "all">("pending");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const pending = listings.filter((l) => l.status === "Pending Approval");
  const shown = (view === "pending" ? pending : listings).filter((l) => `${l.title} ${l.area} ${l.seller.name} ${l.ownerEmail}`.toLowerCase().includes(q.toLowerCase()));
  const open = listings.find((l) => l.id === openId) ?? null;
  const close = () => { setOpenId(null); setRejecting(false); setReason(""); setReasonError(""); };

  const approve = async () => { if (!open) return; const r = await moderate(open.id, actor, "approve"); setMsg(r.ok ? { tone: "success", text: `“${open.title}” approved. It now appears in public search.` } : { tone: "error", text: r.error }); close(); };
  const reject = async () => {
    if (!open) return;
    if (!reason.trim()) { setReasonError("Enter a rejection reason for the seller."); return; }
    const r = await moderate(open.id, actor, "reject", reason); setMsg(r.ok ? { tone: "success", text: `“${open.title}” rejected. The seller can see the reason.` } : { tone: "error", text: r.error }); close();
  };
  const del = async () => { if (!open) return; const r = await remove(open.id, actor); setMsg(r.ok ? { tone: "success", text: "Listing removed." } : { tone: "error", text: r.error }); close(); };

  return (
    <div>
      {!API_ENABLED && <Notice>Local simulation: moderation changes only this browser's demo storage. It is not a real multi-user system.</Notice>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Seller listings view">
          <button className={`chip ${view === "pending" ? "is-on" : ""}`} aria-pressed={view === "pending"} onClick={() => setView("pending")}>Pending approval ({pending.length})</button>
          <button className={`chip ${view === "all" ? "is-on" : ""}`} aria-pressed={view === "all"} onClick={() => setView("all")}>All seller listings ({listings.length})</button>
        </div>
        <input className="control control--pill" aria-label="Search seller listings" placeholder="Search seller listings…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!ready ? <div className="card empty" aria-busy="true">Loading…</div> : shown.length === 0 ? (
        <div className="card empty"><h3>{view === "pending" ? "No listings are waiting for approval" : "No seller listings yet"}</h3><p>{API_ENABLED ? "Seller submissions from every user appear here." : "Seller submissions made in this browser appear here."}</p></div>
      ) : (
        <div className="card table-card"><div className="table-scroll"><table>
          <thead><tr><th scope="col">Listing</th><th scope="col">Area</th><th scope="col">Seller</th><th scope="col">Price</th><th scope="col">Submitted</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{shown.map((l) => (
            <tr key={l.id}><td>{l.title}</td><td>{l.area}</td><td>{l.seller.name}<br /><span className="muted">{l.ownerEmail}</span></td><td>{formatMoney(l.price)}{l.mode === "Rent" ? "/mo" : ""}</td><td>{fmtDate(l.submittedAt ?? l.createdAt)}</td><td><StatusBadge status={l.status} /></td>
              <td><button className="btn btn--outline btn--sm" onClick={() => setOpenId(l.id)}>{l.status === "Pending Approval" ? "Review" : "View"}</button></td></tr>))}
          </tbody></table></div></div>)}
      <Modal open={!!open} title={open ? `Review: ${open.title}` : "Review"} onClose={close}>
        {open && <>
          <p><StatusBadge status={open.status} /> <span className="muted">Seller account: {open.ownerEmail}</span></p>
          {open.images.length > 0 && <ul className="image-picker__grid" aria-label="Listing photos">{open.images.map((src, i) => <li key={i}><Image src={src} alt={`Listing photo ${i + 1}`} width={240} height={180} unoptimized /></li>)}</ul>}
          <ListingDetailsPanel property={listingToProperty(open)} />
          {open.status === "Rejected" && <Notice tone="error">Rejection reason: {open.rejectionReason}</Notice>}
          {rejecting && <TextArea label="Rejection reason (shown to the seller)" rows={3} value={reason} onChange={(e) => { setReason(e.target.value); setReasonError(""); }} error={reasonError} />}
          <div className="button-row">
            {open.status === "Pending Approval" && !rejecting && <><Button variant="accent" onClick={approve}>Approve</Button><Button variant="outline" onClick={() => setRejecting(true)}>Reject</Button></>}
            {rejecting && <><Button variant="accent" onClick={reject}>Confirm rejection</Button><Button variant="outline" onClick={() => { setRejecting(false); setReasonError(""); }}>Cancel</Button></>}
            <Button variant="outline" onClick={del}>Remove listing</Button>
          </div>
        </>}
      </Modal>
    </div>
  );
}
