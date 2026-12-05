// OpenStreetMap Nominatim (DECISIONS: location is entered with OSM). One request per user action,
// never while typing, as the Nominatim usage policy asks.

const NOMINATIM = "https://nominatim.openstreetmap.org";

export type Place = { label: string; latitude: number; longitude: number };

type Result = { display_name: string; lat: string; lon: string; name?: string; address?: Record<string, string> };

function shortLabel(r: Result) {
  const a = r.address ?? {};
  const area = a.suburb ?? a.neighbourhood ?? a.quarter ?? a.village ?? a.road ?? r.name;
  const city = a.city ?? a.town ?? a.county ?? a.state_district;
  return [area, city].filter(Boolean).join(", ") || r.display_name.split(",").slice(0, 2).join(",");
}

async function call(path: string): Promise<Result | null> {
  const res = await fetch(`${NOMINATIM}${path}&format=jsonv2&addressdetails=1&accept-language=en`);
  if (!res.ok) throw new Error("geocode");
  const data = await res.json();
  return Array.isArray(data) ? (data[0] ?? null) : data?.lat ? data : null;
}

async function search(query: string): Promise<Place | null> {
  const r = await call(`/search?q=${encodeURIComponent(query)}&countrycodes=pk&limit=1`);
  return r ? { label: shortLabel(r), latitude: Number(r.lat), longitude: Number(r.lon) } : null;
}

// Many local areas are missing from OpenStreetMap (for example "Lalarukh, Wah Cantt"), so when the
// whole text is not found, the last part (usually the city) gives an approximate point.
export async function findPlace(query: string): Promise<Place | null> {
  const parts = query.split(",").map((p) => p.trim()).filter(Boolean);
  return (await search(query)) ?? (parts.length > 1 ? search(parts[parts.length - 1]) : null);
}

export async function placeAt(latitude: number, longitude: number): Promise<Place> {
  const r = await call(`/reverse?lat=${latitude}&lon=${longitude}&zoom=16`);
  return { label: r ? shortLabel(r) : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`, latitude, longitude };
}
