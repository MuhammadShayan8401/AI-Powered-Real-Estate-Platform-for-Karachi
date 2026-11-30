import type { ListingStatus } from "@/types";
import { Tag } from "./Tag";

const TONE: Record<ListingStatus, "neutral" | "good" | "bad" | "warn"> = { Draft: "neutral", "Pending Approval": "warn", Approved: "good", Rejected: "bad", Sold: "neutral", Rented: "neutral" };
export function StatusBadge({ status }: { status: ListingStatus }) {
  return <Tag tone={TONE[status]}><span className="sr-only">Status: </span>{status}</Tag>;
}
