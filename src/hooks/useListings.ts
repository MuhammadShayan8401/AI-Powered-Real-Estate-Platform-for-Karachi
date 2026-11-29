"use client";
import { useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { KEYS, readJson, writeJson } from "@/lib/storage";
import { canEdit, canMarkClosed, closedStatusFor, isOwner, newListingId, sanitizeListings } from "@/lib/listings";
import { STORAGE_BUDGET_CHARS } from "@/lib/images";
import { verifyAdminSession } from "@/lib/adminSession";
import type { ListingStatus, Role, UserListing } from "@/types";

export interface Actor { email: string; role: Role }
export type ListingFields = Omit<UserListing, "id" | "status" | "ownerEmail" | "createdAt" | "updatedAt" | "submittedAt" | "moderatedAt" | "rejectionReason">;
export type ActionResult = { ok: true; listing?: UserListing } | { ok: false; error: string };

const FULL = "Browser storage is full. Remove some images or delete older listings and try again.";
const DENIED = "You can only manage your own listings.";

/** Reads current listings fresh from storage so concurrent tabs and quick successive actions never overwrite each other. */
function mutate(fn: (cur: UserListing[]) => { next: UserListing[]; listing?: UserListing } | string): ActionResult {
  const cur = sanitizeListings(readJson<unknown>(KEYS.listings, []));
  const res = fn(cur);
  if (typeof res === "string") return { ok: false, error: res };
  if (JSON.stringify(res.next).length > STORAGE_BUDGET_CHARS) return { ok: false, error: FULL };
  return writeJson(KEYS.listings, res.next) ? { ok: true, listing: res.listing } : { ok: false, error: FULL };
}

/** Shared demo data layer for seller listings (localStorage; a local simulation, not a server). */
export function useListings() {
  const [raw, , ready] = useLocalStorage<unknown>(KEYS.listings, []);
  const listings = useMemo(() => sanitizeListings(raw), [raw]);
  const now = () => new Date().toISOString();

  /** Create (no editId) or update a listing. `submit` sends it for approval; otherwise it is kept as a draft. */
  const save = (fields: ListingFields, actor: Actor, submit: boolean, editId?: string): ActionResult =>
    mutate((cur) => {
      if (!actor.email) return "Log in to post a property.";
      if (!editId) {
        const l: UserListing = { ...fields, id: newListingId(cur), ownerEmail: actor.email.toLowerCase(), status: submit ? "Pending Approval" : "Draft", createdAt: now(), updatedAt: now(), submittedAt: submit ? now() : undefined };
        return { next: [l, ...cur], listing: l };
      }
      const old = cur.find((x) => x.id === editId);
      if (!old || !isOwner(old, actor.email)) return DENIED;
      if (!canEdit(old.status)) return "This listing can no longer be edited.";
      // Editing an approved or rejected listing sends it back for review; a draft stays a draft unless submitted.
      const status: ListingStatus = submit || old.status !== "Draft" ? "Pending Approval" : "Draft";
      const l: UserListing = { ...old, ...fields, status, updatedAt: now(), submittedAt: status === "Pending Approval" ? now() : old.submittedAt, rejectionReason: undefined, moderatedAt: undefined };
      return { next: cur.map((x) => (x.id === editId ? l : x)), listing: l };
    });

  const remove = (id: string, actor: Actor): ActionResult =>
    mutate((cur) => {
      const l = cur.find((x) => x.id === id);
      if (!l) return "Listing not found.";
      if (actor.role === "Admin" ? !verifyAdminSession() : !isOwner(l, actor.email)) return DENIED;
      return { next: cur.filter((x) => x.id !== id) };
    });

  const markClosed = (id: string, actor: Actor): ActionResult =>
    mutate((cur) => {
      const l = cur.find((x) => x.id === id);
      if (!l || !isOwner(l, actor.email)) return DENIED;
      if (!canMarkClosed(l.status)) return "Only approved listings can be marked as sold or rented.";
      const u = { ...l, status: closedStatusFor(l.mode), updatedAt: now() };
      return { next: cur.map((x) => (x.id === id ? u : x)), listing: u };
    });

  const moderate = (id: string, actor: Actor, decision: "approve" | "reject", reason?: string): ActionResult =>
    mutate((cur) => {
      if (actor.role !== "Admin" || !verifyAdminSession()) return "Only an administrator can moderate listings.";
      const l = cur.find((x) => x.id === id);
      if (!l) return "Listing not found.";
      if (l.status !== "Pending Approval") return "Only listings pending approval can be moderated.";
      if (decision === "reject" && !reason?.trim()) return "Enter a rejection reason.";
      const u: UserListing = decision === "approve" ? { ...l, status: "Approved", moderatedAt: now(), rejectionReason: undefined } : { ...l, status: "Rejected", moderatedAt: now(), rejectionReason: reason!.trim() };
      return { next: cur.map((x) => (x.id === id ? u : x)), listing: u };
    });

  return { listings, ready, save, remove, markClosed, moderate };
}
