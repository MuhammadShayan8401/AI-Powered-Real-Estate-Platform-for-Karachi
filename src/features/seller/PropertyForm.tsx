"use client";
import { Checkbox } from "@/components/forms/Checkbox";
import { AREA_NAMES } from "@/data/areas";
import { propertyTypeNeedsRooms } from "@/lib/listings";
import type { ListingErrors, ListingFormValues } from "@/lib/listingValidation";
import { Field, Input, Select, TextArea } from "@/components/forms/Field";
import { ImagePicker } from "./ImagePicker";
import { LocationPicker, type Pin } from "@/components/map/LocationPicker";
import { API_ENABLED } from "@/lib/api";

type Props = { values: ListingFormValues; errors: ListingErrors; images: string[]; onChange: (v: ListingFormValues) => void; onImages: (i: string[]) => void; pin: Pin | null; onPin: (p: Pin | null) => void };

export function PropertyForm({ values: v, errors: e, images, onChange, onImages, pin, onPin }: Props) {
  const set = <K extends keyof ListingFormValues>(k: K, val: ListingFormValues[K]) => onChange({ ...v, [k]: val });
  const rooms = propertyTypeNeedsRooms(v.type);
  const setType = (type: ListingFormValues["type"]) => onChange({ ...v, type, furnished: type === "Plot" ? "Not applicable" : v.furnished === "Not applicable" ? "Unfurnished" : v.furnished, beds: type === "Plot" ? "" : v.beds, baths: type === "Plot" ? "" : v.baths });
  return (
    <div className="listing-form">
      <fieldset className="card form-section"><legend className="h3">Basic information</legend>
        <Input label="Property title" value={v.title} maxLength={100} onChange={(x) => set("title", x.target.value)} error={e.title} placeholder="e.g. 3-bedroom apartment with sea view" />
        <TextArea label="Property description" rows={5} value={v.description} onChange={(x) => set("description", x.target.value)} error={e.description} hint="At least 20 characters." />
        <div className="form-row">
          <Field label="Listing purpose"><select className="control" value={v.mode} onChange={(x) => set("mode", x.target.value as ListingFormValues["mode"])}><option value="Buy">For Sale</option><option value="Rent">For Rent</option></select></Field>
          <Field label="Property type"><select className="control" value={v.type} onChange={(x) => setType(x.target.value as ListingFormValues["type"])}><option>House</option><option>Apartment</option><option>Plot</option></select></Field>
        </div>
      </fieldset>
      <fieldset className="card form-section"><legend className="h3">Location</legend>
        <Select label="Karachi area" value={v.area} onChange={(x) => { set("area", x.target.value); onPin(null); }} options={AREA_NAMES} error={e.area} />
        <Input label="Address or location details" value={v.address} onChange={(x) => set("address", x.target.value)} error={e.address} placeholder="e.g. Block 13-D, near the main road" />
        <Input label="Landmark (optional)" value={v.landmark} onChange={(x) => set("landmark", x.target.value)} />
        {API_ENABLED && <LocationPicker area={v.area} value={pin} onChange={onPin} />}
      </fieldset>
      <fieldset className="card form-section"><legend className="h3">Property specifications</legend>
        <Input label={v.mode === "Rent" ? "Monthly rent (PKR)" : "Price (PKR)"} type="number" min={1} inputMode="numeric" value={v.price} onChange={(x) => set("price", x.target.value)} error={e.price} />
        <div className="form-row">
          <Input label="Property size" type="number" min={1} value={v.size} onChange={(x) => set("size", x.target.value)} error={e.size} />
          <Field label="Size unit"><select className="control" value={v.unit} onChange={(x) => set("unit", x.target.value as ListingFormValues["unit"])}><option value="sq ft">Square Feet</option><option value="sq yd">Square Yards</option><option value="marla">Marla</option><option value="kanal">Kanal</option></select></Field>
        </div>
        {rooms ? <div className="form-row"><Input label="Bedrooms" type="number" min={0} max={20} value={v.beds} onChange={(x) => set("beds", x.target.value)} error={e.beds} /><Input label="Bathrooms" type="number" min={0} max={20} value={v.baths} onChange={(x) => set("baths", x.target.value)} error={e.baths} /></div> : <p className="muted">Bedrooms and bathrooms are not needed for plots.</p>}
        <div className="form-row">
          <Checkbox checked={v.parking} onChange={(x) => set("parking", x.target.checked)}>Parking available</Checkbox>
          {rooms && <Field label="Furnishing"><select className="control" value={v.furnished} onChange={(x) => set("furnished", x.target.value as ListingFormValues["furnished"])}><option>Unfurnished</option><option>Furnished</option></select></Field>}
        </div>
      </fieldset>
      <fieldset className="card form-section"><legend className="h3">Property images</legend><ImagePicker images={images} onChange={onImages} error={e.images} /></fieldset>
      <fieldset className="card form-section"><legend className="h3">Seller details</legend>
        <Input label="Seller name" value={v.sellerName} onChange={(x) => set("sellerName", x.target.value)} error={e.sellerName} autoComplete="name" />
        <div className="form-row"><Input label="Contact number" type="tel" value={v.phone} onChange={(x) => set("phone", x.target.value)} error={e.phone} autoComplete="tel" placeholder="0300 1234567" /><Input label="Email" type="email" value={v.email} onChange={(x) => set("email", x.target.value)} error={e.email} autoComplete="email" /></div>
      </fieldset>
    </div>
  );
}
