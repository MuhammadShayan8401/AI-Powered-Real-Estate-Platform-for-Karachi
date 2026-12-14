"use client";
import { useEffect, useRef, useState } from "react";
import { api, type ApiArea } from "@/lib/api";
import "leaflet/dist/leaflet.css";

export interface Pin { lat: number; lng: number }
const KARACHI: [number, number] = [24.8607, 67.0011];
const inKarachi = (lat: number, lng: number) => lat >= 23.5 && lat <= 26 && lng >= 66 && lng <= 68.5; // same box the API enforces

let centres: Promise<Record<string, [number, number]>> | null = null;
function areaCentres() {
  centres ??= api<ApiArea[]>("/api/areas").then((a) => Object.fromEntries(a.map((x) => [x.name, [x.latitude, x.longitude] as [number, number]]))).catch(() => { centres = null; return {}; });
  return centres;
}

/** Click (or drag the marker) to set the exact pin. Without a pin the API uses the middle of the chosen area. */
export function LocationPicker({ area, value, onChange }: { area: string; value: Pin | null; onChange: (p: Pin | null) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const libRef = useRef<typeof import("leaflet") | null>(null);
  const cb = useRef(onChange); cb.current = onChange;
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);

  const place = (p: Pin | null) => {
    const L = libRef.current, map = mapRef.current;
    if (!L || !map) return;
    if (!p) { markerRef.current?.remove(); markerRef.current = null; return; }
    if (markerRef.current) { markerRef.current.setLatLng([p.lat, p.lng]); return; }
    const icon = L.divIcon({ className: "", iconSize: [24, 24], iconAnchor: [12, 12], html: '<span style="display:block;width:20px;height:20px;border-radius:50%;background:#b4532a;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"></span>' });
    const m = L.marker([p.lat, p.lng], { draggable: true, icon, keyboard: false }).addTo(map);
    m.on("dragend", () => { const ll = m.getLatLng(); if (inKarachi(ll.lat, ll.lng)) cb.current({ lat: ll.lat, lng: ll.lng }); else { setNote("That point is outside Karachi."); m.setLatLng(markerRef.current ? m.getLatLng() : [KARACHI[0], KARACHI[1]]); } });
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
      setReady(true);
    })();
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; markerRef.current = null; };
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
      <p className="muted" role="status">{note || (value ? `Pin set at ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}. Drag it or click elsewhere to move it.` : "Click the map to place the exact pin. If you skip this, the middle of the chosen area is used.")}</p>
    </div>
  );
}
