"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useListings, type ListingFields } from "@/hooks/useListings";
import { isOwner, canEdit } from "@/lib/listings";
import { validateListing, type ListingErrors, type ListingFormValues } from "@/lib/listingValidation";
import { API_ENABLED } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PropertyForm } from "./PropertyForm";
import { ListingPreview } from "./ListingPreview";

const BLANK: ListingFormValues = { title: "", description: "", mode: "Buy", type: "House", area: "DHA", address: "", landmark: "", price: "", size: "", unit: "sq yd", beds: "", baths: "", parking: false, furnished: "Unfurnished", sellerName: "", phone: "", email: "" };

export function PostPropertyView({ editId }: { editId?: string }) {
  const router = useRouter();
  const { user, setUser } = useCurrentUser();
  const { listings, ready, save } = useListings();
  const [values, setValues] = useState<ListingFormValues>(BLANK);
  const [images, setImages] = useState<string[]>([]);
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [errors, setErrors] = useState<ListingErrors>({});
  const [step, setStep] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const loaded = useRef(false);
  const summary = useRef<HTMLDivElement>(null);
  const existing = editId ? listings.find((l) => l.id === editId) : undefined;

  // Prefill once: from the listing being edited, otherwise from the demo profile (contact details stay editable).
  useEffect(() => {
    if (loaded.current || !ready || !user) return;
    if (editId) {
      if (!existing) return;
      loaded.current = true;
      setValues({ title: existing.title, description: existing.description, mode: existing.mode, type: existing.type, area: existing.area, address: existing.address, landmark: existing.landmark, price: String(existing.price), size: String(existing.size), unit: existing.unit, beds: existing.type === "Plot" ? "" : String(existing.beds), baths: existing.type === "Plot" ? "" : String(existing.baths), parking: existing.parking, furnished: existing.furnished, sellerName: existing.seller.name, phone: existing.seller.phone, email: existing.seller.email });
      setImages(existing.images);
      setPin(existing.latitude != null && existing.longitude != null ? { lat: existing.latitude, lng: existing.longitude } : null);
    } else { loaded.current = true; setValues((v) => ({ ...v, sellerName: user.name === "Demo User" ? "" : user.name, email: user.email, phone: user.phone ?? "" })); }
  }, [ready, user, editId, existing]);

  if (editId && ready && (!existing || !isOwner(existing, user?.email))) return <section className="section section--top"><div className="wrap wrap--narrow"><div className="card empty"><h2 className="h3">Listing not found</h2><p>You can only edit your own listings.</p><Button href="/dashboard?tab=my-properties">Back to My Properties</Button></div></div></section>;
  if (existing && !canEdit(existing.status)) return <section className="section section--top"><div className="wrap wrap--narrow"><div className="card empty"><h2 className="h3">This listing can no longer be edited</h2><p>Listings marked as {existing.status} are closed.</p><Button href="/dashboard?tab=my-properties">Back to My Properties</Button></div></div></section>;

  const toFields = (): ListingFields => {
    const plot = values.type === "Plot";
    return { title: values.title.trim(), description: values.description.trim(), mode: values.mode, type: values.type, area: values.area as ListingFields["area"], address: values.address.trim(), landmark: values.landmark.trim(), price: Number(values.price) || 0, size: Number(values.size) || 0, unit: values.unit, beds: plot ? 0 : Number(values.beds) || 0, baths: plot ? 0 : Number(values.baths) || 0, parking: values.parking, furnished: plot ? "Not applicable" : values.furnished, images, seller: { name: values.sellerName.trim(), phone: values.phone.trim(), email: values.email.trim() }, ...(pin ? { latitude: pin.lat, longitude: pin.lng } : {}) };
  };
  const fail = (errs: ListingErrors) => { setErrors(errs); setMessage({ tone: "error", text: "Please fix the highlighted fields. Your entries are kept." }); setTimeout(() => summary.current?.focus(), 0); };

  const preview = () => { const errs = validateListing(values, images.length, false); if (Object.keys(errs).length) return fail(errs); setErrors({}); setMessage(null); setStep("preview"); window.scrollTo({ top: 0 }); };
  const persist = async (submit: boolean) => {
    if (!user) return;
    setBusy(true); setMessage(null);
    if (!API_ENABLED) await new Promise((r) => setTimeout(r, 500)); // brief feedback state; browser storage itself is instant
    const res = await save(toFields(), { email: user.email, role: user.role }, submit, editId);
    setBusy(false);
    if (!res.ok) { setMessage({ tone: "error", text: res.error }); return; }
    // Remember contact details on the demo profile so the next ad is pre-filled.
    setUser({ ...user, name: user.name === "Demo User" ? values.sellerName.trim() || user.name : user.name, phone: values.phone.trim() || user.phone });
    router.push(`/dashboard?tab=my-properties&notice=${submit ? "submitted" : "draft"}`);
  };
  const draft = () => { const errs = validateListing(values, images.length, true); if (Object.keys(errs).length) return fail(errs); void persist(false); };

  return (
    <section className="section section--top"><div className="wrap wrap--narrow">
      {(!user?.phone || user.name === "Demo User") && step === "edit" && <Notice>Please complete your seller details (name and phone) before submitting. They are saved to your profile for next time.</Notice>}
      <Notice>{API_ENABLED ? "Your listing is saved to the Aashiana database. It becomes public after an administrator approves it. Photos are resized in your browser before upload." : "Local frontend demo: your listing is stored in this browser only and reviewed by the Admin demo account. It is not published to other users or devices."}</Notice>
      {editId && existing && existing.status !== "Draft" && <Notice>Saving changes to this {existing.status.toLowerCase()} listing sends it back to Pending Approval.</Notice>}
      <div ref={summary} tabIndex={-1} aria-live="polite">{message && <Notice tone={message.tone}>{message.text}</Notice>}{Object.keys(errors).length > 0 && <ul className="error-summary">{Object.values(errors).map((m) => <li key={m}>{m}</li>)}</ul>}</div>
      {step === "edit" ? <>
        <PropertyForm values={values} errors={errors} images={images} onChange={setValues} onImages={setImages} pin={pin} onPin={setPin} />
        <div className="button-row button-row--sticky"><Button variant="accent" type="button" onClick={preview} disabled={busy}>Preview listing</Button><Button variant="outline" type="button" onClick={draft} disabled={busy}>{busy ? "Saving…" : "Save as draft"}</Button><Button variant="outline" href="/dashboard?tab=my-properties">Cancel</Button></div>
      </> : <>
        <h2 className="h3">Preview: how your listing will look</h2>
        <ListingPreview values={values} images={images} />
        <div className="button-row button-row--sticky"><Button variant="outline" type="button" onClick={() => setStep("edit")} disabled={busy}>Back to edit</Button><Button variant="accent" type="button" onClick={() => void persist(true)} disabled={busy}>{busy ? "Submitting…" : editId ? "Save and submit for approval" : "Submit for approval"}</Button></div>
      </>}
    </div></section>
  );
}
