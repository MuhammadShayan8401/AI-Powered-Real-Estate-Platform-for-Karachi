"use client";
import { useEffect, useRef, useState } from "react";
import { API_ENABLED, api, type ApiArea } from "@/lib/api";
import "leaflet/dist/leaflet.css";

export interface Pin { lat: number; lng: number }
const KARACHI: [number, number] = [24.8607, 67.0011];
const inKarachi = (lat: number, lng: number) => lat >= 23.5 && lat <= 26 && lng >= 66 && lng <= 68.5; // same box the API enforces

/** Same approximate centres the backend seeds; used when there is no API (demo mode) or the API is unreachable. */
const FALLBACK_CENTRES: Record<string, [number, number]> = {
  "DHA": [24.8003, 67.0645], "Clifton": [24.8138, 67.0300], "Gulshan-e-Iqbal": [24.9215, 67.0924],
  "Gulistan-e-Jauhar": [24.9180, 67.1360], "North Nazimabad": [24.9400, 67.0400], "Bahria Town Karachi": [25.0100, 67.3100],
  "Scheme 33": [24.9650, 67.1350], "PECHS": [24.8600, 67.0600], "Federal B Area": [24.9300, 67.0800], "Saddar": [24.8600, 67.0100],
};
let centres: Promise<Record<string, [number, number]>> | null = null;
function areaCentres() {
  if (!API_ENABLED) return Promise.resolve(FALLBACK_CENTRES);
  centres ??= api<ApiArea[]>("/api/areas")
    .then((a) => ({ ...FALLBACK_CENTRES, ...Object.fromEntries(a.map((x) => [x.name, [x.latitude, x.longitude] as [number, number]])) }))
    .catch(() => { centres = null; return FALLBACK_CENTRES; });
  return centres;
}

/** Click (or drag the marker) to set the exact pin. Without a pin the API uses the middle of the chosen area. */
export function LocationPicker({ area, value, onChange }: { area: string; value: Pin | null; onChange: (p: Pin | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const roRef = useRef<ResizeObserver | null>(null);
  const libRef = useRef<typeof import("leaflet") | null>(null);
  const cb = useRef(onChange); cb.current = onChange;
  const last = useRef<Pin>({ lat: KARACHI[0], lng: KARACHI[1] });
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);

  const place = (p: Pin | null) => {
    const L = libRef.current, map = mapRef.current;
    if (!L || !map) return;
    if (!p) { markerRef.current?.remove(); markerRef.current = null; return; }
    last.current = p;
    if (markerRef.current) { markerRef.current.setLatLng([p.lat, p.lng]); return; }
    const icon = L.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], html: '<span style="display:block;width:20px;height:20px;border-radius:50%;background:#b4532a;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"></span>' });
    const m = L.marker([p.lat, p.lng], { draggable: true, icon, keyboard: false }).addTo(map);
    m.on("dragend", () => { const ll = m.getLatLng(); if (inKarachi(ll.lat, ll.lng)) { setNote(""); last.current = { lat: ll.lat, lng: ll.lng }; cb.current({ lat: ll.lat, lng: ll.lng }); } else { setNote("That point is outside Karachi."); m.setLatLng([last.current.lat, last.current.lng]); } });
    markerRef.current = m;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await import("leaflet");
      const L = (mod.default ?? mod) as typeof import("leaflet");
      if (cancelled || !el.current) return;
      libRef.current = L;
      const map = L.map(el.current, { scrollWheelZoom: false }).setView(KARACHI, 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      map.on("click", (e) => {
        if (!inKarachi(e.latlng.lat, e.latlng.lng)) { setNote("That point is outside Karachi."); return; }
        setNote(""); cb.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
      mapRef.current = map;
      // The form lays out after mount; tell Leaflet its real size or tiles stay grey/blank.
      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(el.current); roRef.current = ro;
      setTimeout(() => map.invalidateSize(), 0);
      setReady(true);
    })();
    return () => { cancelled = true; roRef.current?.disconnect(); mapRef.current?.remove(); mapRef.current = null; markerRef.current = null; };
  }, []);

  // keep the marker in sync with the form value
  useEffect(() => { if (ready) place(value); }, [ready, value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  // centre the map on the chosen area (and on the pin when there is one)
  useEffect(() => {
    if (!ready) return;
    if (value) { mapRef.current?.setView([value.lat, value.lng], 15); return; }
    let live = true;
    void areaCentres().then((c) => { if (live && c[area]) mapRef.current?.setView(c[area], 14); });
    return () => { live = false; };
  }, [ready, area]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div ref={el} role="application" aria-label="Map: click to place the property pin" style={{ height: 300, width: "100%", borderRadius: 12, overflow: "hidden", zIndex: 0 }} />
      <p className="muted" role="status">{note || (value ? `Pin set. Drag or click to move it.` : "Click the map to place the pin, or the area centre is used.")}</p>
    </div>
  );
}
