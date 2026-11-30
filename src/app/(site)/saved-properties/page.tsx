import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AccessGate } from "@/components/layout/AccessGate";
import { SavedView } from "@/features/saved/SavedView";

export const metadata: Metadata = { title: "Saved Properties" };
export default function SavedPage() {
  return (<><PageHeader eyebrow="Saved properties" title={<>Your <em>shortlist</em></>} intro="Search, remove and compare up to three saved homes." /><AccessGate nextPath="/saved-properties" what="Saved properties belong to your account."><SavedView /></AccessGate></>);
}
