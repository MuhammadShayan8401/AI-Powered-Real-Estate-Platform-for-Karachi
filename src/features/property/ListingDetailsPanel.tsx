import type { Property } from "@/types";
import { formatMoney } from "@/lib/format";

/** Specification list shared by the property detail page, the seller preview and the admin review dialog. */
export function ListingDetailsPanel({ property: p }: { property: Property }) {
  const rows: [string, string][] = [
    ["Purpose", p.mode === "Buy" ? "For sale" : "For rent"], ["Property type", p.type], ["Area", p.area],
    ...(p.address ? [["Address", p.address] as [string, string]] : []), ...(p.landmark ? [["Landmark", p.landmark] as [string, string]] : []),
    ["Price", `${formatMoney(p.price)}${p.mode === "Rent" ? " / month" : ""}`], ["Size", `${p.size.toLocaleString()} ${p.unit}`],
    ...(p.type !== "Plot" ? [["Bedrooms", String(p.beds)] as [string, string], ["Bathrooms", String(p.baths)] as [string, string]] : []),
    ...(p.parking !== undefined ? [["Parking", p.parking ? "Available" : "Not available"] as [string, string]] : []),
    ...(p.furnished && p.furnished !== "Not applicable" ? [["Furnishing", p.furnished] as [string, string]] : []),
  ];
  return (
    <div className="details-panel">
      {p.description && <><h3 className="h3">Description</h3><p className="details-panel__desc">{p.description}</p></>}
      <h3 className="h3">Specifications</h3>
      <dl className="spec-list">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {p.seller && <><h3 className="h3">Seller</h3><dl className="spec-list"><div><dt>Name</dt><dd>{p.seller.name}</dd></div><div><dt>Phone</dt><dd>{p.seller.phone}</dd></div><div><dt>Email</dt><dd>{p.seller.email}</dd></div></dl></>}
    </div>
  );
}
