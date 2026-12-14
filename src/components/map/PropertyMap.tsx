"use client";
<<<<<<< HEAD
import { useEffect, useRef, useState } from "react";
import { LocateFixed, Maximize2, Search, X } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
=======
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31

import type { MapPin } from "./PropertyMapTypes";
export type { MapPin };

<<<<<<< HEAD
export interface MapBounds { south: number; west: number; north: number; east: number }
type LeafletNS = typeof import("leaflet");
const KARACHI: [number, number] = [24.8607, 67.0011];

interface Props {
  pins: MapPin[]; height?: number; label?: string;
  /** Pin to emphasise, for example the listing card the visitor is hovering. */
  highlightId?: string | number | null;
  onPinClick?: (id: string | number) => void;
  /** When given, a "Search this area" button reports the visible map bounds. */
  onSearchArea?: (b: MapBounds) => void; areaActive?: boolean; onClearArea?: () => void;
}

/**
 * OpenStreetMap view (Leaflet). Loaded in the browser only. Pins use plain circle markers, so no marker image files are needed;
 * nearby property pins are grouped into clusters. Tiles come from the public OpenStreetMap server, which is fine for a prototype.
 */
export function PropertyMap({ pins, height = 360, label = "Map of listings", highlightId, onPinClick, onSearchArea, areaActive, onClearArea }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markers = useRef(new Map<string, import("leaflet").CircleMarker>());
  const fitAll = useRef<(() => void) | null>(null);
  const clickRef = useRef(onPinClick);
  const [status, setStatus] = useState("");
  const [canFit, setCanFit] = useState(false);
  const key = JSON.stringify(pins.map((p) => [p.id, p.lat, p.lng, p.kind, p.color]));
  useEffect(() => { clickRef.current = onPinClick; }, [onPinClick]);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    const store = markers.current;
    (async () => {
      const mod = await import("leaflet");
      const L = (mod.default ?? mod) as LeafletNS;
      // The cluster plugin extends the global L object, so expose it before loading the plugin.
      (window as unknown as { L: LeafletNS }).L = L;
      await import("leaflet.markercluster");
      if (cancelled || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false }).setView(KARACHI, 11);
      mapRef.current = map;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      const cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 44 });
=======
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
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
      const pts: [number, number][] = [];
      // facilities first so property pins sit on top
      for (const p of [...pins].sort((a, b) => Number(a.kind === "property") - Number(b.kind === "property"))) {
        const property = p.kind !== "facility";
<<<<<<< HEAD
        const m = L.circleMarker([p.lat, p.lng], { radius: property ? 9 : 5, color: "#ffffff", weight: 2, fillColor: p.color ?? (property ? "#b4532a" : "#2f6f6b"), fillOpacity: 1 });
=======
        const m = L.circleMarker([p.lat, p.lng], { radius: property ? 9 : 5, color: "#ffffff", weight: 2, fillColor: p.color ?? (property ? "#b4532a" : "#2f6f6b"), fillOpacity: 1 }).addTo(map);
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
        // DOM nodes (not HTML strings) so listing text can never inject markup.
        const box = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = p.label;
        box.appendChild(strong);
        if (p.href) { const a = document.createElement("a"); a.href = p.href; a.textContent = "View listing"; a.style.display = "block"; box.appendChild(a); }
        m.bindPopup(box);
<<<<<<< HEAD
        if (property) { m.on("click", () => clickRef.current?.(p.id)); cluster.addLayer(m); store.set(String(p.id), m); pts.push([p.lat, p.lng]); }
        else m.addTo(map);
      }
      map.addLayer(cluster);
      const fit = () => { if (!map) return; if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 }); else if (pts.length === 1) map.setView(pts[0], 15); };
      fitAll.current = fit; setCanFit(pts.length > 1);
      fit();
      let you: import("leaflet").CircleMarker | undefined;
      map.on("locationfound", (e) => { you?.remove(); you = L.circleMarker(e.latlng, { radius: 8, color: "#ffffff", weight: 3, fillColor: "#24201d", fillOpacity: 1 }).addTo(map!).bindPopup("You are here"); setStatus(""); });
      map.on("locationerror", () => setStatus("Could not get your location. Check that location access is allowed for this site."));
    })();
    return () => { cancelled = true; map?.remove(); mapRef.current = null; fitAll.current = null; store.clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    markers.current.forEach((m, id) => {
      const on = highlightId !== undefined && highlightId !== null && String(highlightId) === id;
      m.setStyle({ radius: on ? 13 : 9, weight: on ? 4 : 2, color: on ? "#24201d" : "#ffffff" });
      if (on) m.bringToFront();
    });
  }, [highlightId, key]);

  const locate = () => {
    if (!mapRef.current) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) { setStatus("Location is not available in this browser."); return; }
    setStatus("Finding your location…");
    mapRef.current.locate({ setView: true, maxZoom: 15, timeout: 10000 });
  };
  const searchArea = () => { const b = mapRef.current?.getBounds(); if (b && onSearchArea) onSearchArea({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() }); };

  return (
    <div style={{ position: "relative" }}>
      <div ref={el} role="region" aria-label={label} style={{ height, width: "100%", borderRadius: 12, overflow: "hidden", zIndex: 0 }} />
      <div className="map-tools">
        {onSearchArea && <button type="button" className="btn btn--light btn--sm" onClick={searchArea}><Search size={14} aria-hidden="true" /> Search this area</button>}
        {areaActive && onClearArea && <button type="button" className="btn btn--light btn--sm" onClick={onClearArea}><X size={14} aria-hidden="true" /> Clear area</button>}
        {canFit && <button type="button" className="btn btn--light btn--sm" onClick={() => fitAll.current?.()}><Maximize2 size={14} aria-hidden="true" /> Show all</button>}
        <button type="button" className="btn btn--light btn--sm" onClick={locate}><LocateFixed size={14} aria-hidden="true" /> Locate me</button>
      </div>
      {status && <p className="map-status" role="status">{status}</p>}
    </div>
  );
=======
        if (property) pts.push([p.lat, p.lng]);
      }
      if (pts.length > 1) map.fitBounds(pts, { padding: [30, 30], maxZoom: 15 });
      else if (pts.length === 1) map.setView(pts[0], 15);
    })();
    return () => { cancelled = true; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div ref={el} role="region" aria-label={label} style={{ height, width: "100%", borderRadius: 12, overflow: "hidden", zIndex: 0 }} />;
>>>>>>> 995c2f35a796b0444f33d17a7c4b5cf2664a3a31
}
