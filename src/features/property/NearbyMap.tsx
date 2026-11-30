"use client";
import { useEffect, useMemo, useState } from "react";
import { PropertyMap, type MapPin } from "@/components/map/PropertyMap";
import { Tag } from "@/components/ui/Tag";
import { API_ENABLED, api, type ApiNearby } from "@/lib/api";
import type { Property } from "@/types";

const COLORS: Record<string, string> = { School: "#3b6fb6", Hospital: "#c0392b", Park: "#3f8f4f", Market: "#c28a1e", Mosque: "#6b4c9a", Transit: "#2f6f6b" };

/** Property pin on an OpenStreetMap map plus nearby schools, hospitals, parks, markets, mosques and transit (OSM data via the backend). */
export function NearbyMap({ property: p }: { property: Property }) {
  const [near, setNear] = useState<ApiNearby | null>(null);
  const [loading, setLoading] = useState(API_ENABLED);
  const lat = p.latitude, lng = p.longitude;
  useEffect(() => {
    if (!API_ENABLED || lat == null || lng == null) return;
    let live = true;
    api<ApiNearby>("/api/geo/nearby", { params: { lat, lng, radius_m: 1000 } }).then((n) => live && setNear(n)).catch(() => undefined).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [lat, lng]);
  const pins = useMemo<MapPin[]>(() => {
    if (lat == null || lng == null) return [];
    const facilities = (near?.items ?? []).slice(0, 40).map((i, k) => ({ id: `f${k}`, lat: i.latitude, lng: i.longitude, label: `${i.category}: ${i.name} (${i.distanceM} m)`, kind: "facility" as const, color: COLORS[i.category] }));
    return [...facilities, { id: p.id, lat, lng, label: p.title, kind: "property" as const }];
  }, [near, lat, lng, p.id, p.title]);
  if (lat == null || lng == null) return null;
  return (
    <div className="card details-card">
      <h3 className="h3">Location and nearby facilities</h3>
      <PropertyMap pins={pins} height={340} label={`Map showing ${p.title}`} />
      <p className="muted">Pin is placed near the centre of {p.area}; exact addresses are not verified.</p>
      {API_ENABLED && (loading ? <p className="muted" aria-busy="true">Looking up facilities within 1 km…</p>
        : near?.available ? <div className="card-tags" aria-label="Facilities within 1 km">{Object.entries(near.counts).map(([k, v]) => <Tag key={k}>{k}: {v}</Tag>)}</div>
        : <p className="muted">Nearby facilities are unavailable right now (the OpenStreetMap service did not respond).</p>)}
      <p className="muted">Map data © OpenStreetMap contributors.</p>
    </div>
  );
}
