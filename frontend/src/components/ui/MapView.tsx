"use client";
// OpenStreetMap through Leaflet (DECISIONS: location is only entered and saved in Phase 1).
// Shows the chosen point with the board's blue ".me" dot; no outfit pins or distances (8th semester).
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";
import { useEffect, useRef } from "react";

// Centre of Wah Cantt, shown until the user chooses a location.
const DEFAULT_CENTRE: [number, number] = [33.7715, 72.7511];

type Props = { latitude: number | null; longitude: number | null; minHeight: number };

export function MapView({ latitude, longitude, minHeight }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const point = latitude !== null && longitude !== null ? ([latitude, longitude] as [number, number]) : null;

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !box.current || map.current) return;
      map.current = L.map(box.current, { scrollWheelZoom: false }).setView(DEFAULT_CENTRE, 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(map.current);
      marker.current = L.marker(DEFAULT_CENTRE, { icon: L.divIcon({ className: "me", iconSize: [16, 16] }), keyboard: false });
      box.current.dispatchEvent(new Event("leaflet-ready"));
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  const lat = point?.[0];
  const lng = point?.[1];
  useEffect(() => {
    const show = () => {
      if (!map.current || !marker.current) return;
      if (lat === undefined || lng === undefined) {
        marker.current.remove();
        return;
      }
      marker.current.setLatLng([lat, lng]).addTo(map.current);
      // No animation: an animated move still running when the step changes crashes Leaflet.
      map.current.setView([lat, lng], 14, { animate: false });
    };
    show();
    const el = box.current;
    el?.addEventListener("leaflet-ready", show);
    return () => el?.removeEventListener("leaflet-ready", show);
  }, [lat, lng]);

  return <div ref={box} className="map" style={{ minHeight, zIndex: 0 }} role="img" aria-label="Map of your area" />;
}
