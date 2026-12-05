"use client";
// State behind the location fields (#49, #50, #60): typed area or the browser's location,
// turned into coordinates with Nominatim only when the user asks or saves (FR-007).
import { useRef, useState } from "react";
import { findPlace, placeAt, type Place } from "@/lib/geocode";
import type { Location } from "@/lib/api/users";

export type LocationForm = ReturnType<typeof useLocationForm>;

export function useLocationForm(initial: Location | null) {
  const [area, setArea] = useState(initial?.location ?? "");
  const [point, setPoint] = useState<Place | null>(
    initial ? { label: initial.location, latitude: initial.latitude, longitude: initial.longitude } : null,
  );
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Leaving the field and pressing Save at once must not send the same lookup twice.
  const pending = useRef<{ text: string; result: Promise<Place | null> } | null>(null);

  function lookUp(): Promise<Place | null> {
    const text = area.trim();
    if (text.length < 2) {
      setError("Type your area or address");
      return Promise.resolve(null);
    }
    if (point && point.label === text) return Promise.resolve(point);
    if (pending.current?.text === text) return pending.current.result;
    const result = search(text).finally(() => (pending.current = null));
    pending.current = { text, result };
    return result;
  }

  async function search(text: string): Promise<Place | null> {
    setBusy(true);
    setError("");
    try {
      const found = await findPlace(text);
      if (!found) {
        setError("We couldn't find that area. Add your city after a comma, like \"Lalarukh, Wah Cantt\".");
        return null;
      }
      const place = { ...found, label: text };
      setPoint(place);
      return place;
    } catch {
      setError("We couldn't look up that area right now. Check your connection and try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  function locate() {
    if (!navigator.geolocation) return setBlocked(true);
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const place = await placeAt(coords.latitude, coords.longitude).catch(() => ({
          label: `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }));
        setBlocked(false);
        setArea(place.label);
        setPoint(place);
        setBusy(false);
      },
      () => {
        setBlocked(true);
        setBusy(false);
      },
      { enableHighAccuracy: false, timeout: 15_000 },
    );
  }

  const changed = area.trim() !== (initial?.location ?? "");
  return { area, setArea, point, blocked, error, busy, lookUp, locate, changed };
}

export function toLocation(place: Place): Location {
  return { location: place.label, latitude: place.latitude, longitude: place.longitude };
}
