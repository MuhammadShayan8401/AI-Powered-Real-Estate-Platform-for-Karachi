import type { Role, UserListing } from "@/types";

export interface Actor { email: string; role: Role }
export type ListingFields = Omit<UserListing, "id" | "status" | "ownerEmail" | "createdAt" | "updatedAt" | "submittedAt" | "moderatedAt" | "rejectionReason">;
export type ActionResult = { ok: true; listing?: UserListing } | { ok: false; error: string };
/** "mine" = the logged-in user's own listings; "admin" = every seller listing (admin session). */
export type ListingScope = "mine" | "admin";
export interface ListingsApi {
  listings: UserListing[]; ready: boolean;
  save: (fields: ListingFields, actor: Actor, submit: boolean, editId?: string) => Promise<ActionResult>;
  remove: (id: string, actor: Actor) => Promise<ActionResult>;
  markClosed: (id: string, actor: Actor) => Promise<ActionResult>;
  moderate: (id: string, actor: Actor, decision: "approve" | "reject", reason?: string) => Promise<ActionResult>;
}
