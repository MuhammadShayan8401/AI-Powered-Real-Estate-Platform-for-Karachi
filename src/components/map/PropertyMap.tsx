"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

import type { MapPin } from "./PropertyMapTypes";
export type { MapPin };

const KARACHI: [number, number] = [24.8607, 67.0011];

/**
 * OpenStreetMap view (Leaflet). Loaded in the browser only. Pins use plain circle markers, so no marker image files are needed.
 * Tiles come from the public OpenStreetMap server, which is fine for a prototype; use a tile provider for heavy production traffic.
 */
export function PropertyMap({ pins, height = 360, label = "Map of listings" }: { pins: MapPin[]; height?: number; label?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(pins.map((p) => [p.id, p.lat, p.lng, p.kind, p.color]));
  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const mod = await import("leaflet");
      const L = (mod.default ?? mod) as typeof import("leaflet");
      if (cancelled || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false }).setView(KARACHI, 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      const pts: [number, number][] = [];
      // facilities first so property pins sit on top
      for (const p of [...pins].sort((a, b) => Number(a.kind === "property") - Number(b.kind === "property"))) {
        const property = p.kind !== "facility";
        const m = L.circleMarker([p.lat, p.lng], { radius: property ? 9 : 5, color: "#ffffff", weight: 2, fillColor: p.color ?? (property ? "#b4532a" : "#2f6f6b"), fillOpacity: 1 }).addTo(map);
        // DOM nodes (not HTML strings) so listing text can never inject markup.
        const box = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = p.label;
        box.appendChild(strong);
        if (p.href) { const a = document.createElement("a"); a.href = p.href; a.textContent = "View listing"; a.style.display = "block"; box.appendChild(a); }
        m.bindPopup(box);
        if (property) pts.push([p.lat, p.lng]);
      }
      if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
      else if (pts.length === 1) map.setView(pts[0], 15);
    })();
    return () => { cancelled = true; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div ref={el} role="region" aria-label={label} style={{ height, width: "100%", borderRadius: 12, overflow: "hidden", zIndex: 0 }} />;
}
