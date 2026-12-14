import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { AccessGate } from "@/components/layout/AccessGate";
import { PostPropertyView } from "@/features/seller/PostPropertyView";

export const metadata: Metadata = { title: "Post an Ad" };
export default async function PostPropertyPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const editId = edit && /^u-[a-z0-9]+$/.test(edit) ? edit : undefined;
  return (<>
    <PageHeader eyebrow="Post an Ad" title={editId ? <>Edit your <em>listing</em></> : <>List your property on <em>Karachi’s</em> map</>} intro="Add details and photos. Admins review each listing." />
    <AccessGate nextPath={editId ? `/post-property?edit=${editId}` : "/post-property"} what="Log in with your account to post an ad."><PostPropertyView key={editId ?? "new"} editId={editId} /></AccessGate>
  </>);
}
