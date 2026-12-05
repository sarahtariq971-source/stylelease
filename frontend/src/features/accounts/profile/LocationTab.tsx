"use client";
// #60 Location (FR-007), saved toast #385. No search radius (8th semester).
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { MapView } from "@/components/ui/MapView";
import { LocationFields } from "../location/LocationFields";
import { toLocation, useLocationForm } from "../location/useLocationForm";
import { TabActions } from "./TabActions";
import type { TabProps } from "./types";

export function LocationTab({ onDirty, onSaved, onFailed, onCancel }: TabProps) {
  const { user, setUser } = useAuth();
  const form = useLocationForm(
    user?.location && user.latitude !== null && user.longitude !== null
      ? { location: user.location, latitude: user.latitude, longitude: user.longitude }
      : null,
  );
  const [busy, setBusy] = useState(false);
  const { changed } = form;

  useEffect(() => onDirty(changed), [changed, onDirty]);

  async function save(e: FormEvent) {
    e.preventDefault();
    // Leaving the area field starts the lookup; save waits for it rather than blocking the click.
    const place = await form.lookUp();
    if (!place) return onFailed();
    setBusy(true);
    try {
      setUser(await usersApi.saveLocation(toLocation(place)));
      onSaved({ kind: "in", title: "Location updated", text: `Your area is now ${place.label}.` });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      onFailed();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="col" style={{ gap: 18 }} onSubmit={save} noValidate>
      <h2 className="h3">Location</h2>
      <MapView latitude={form.point?.latitude ?? null} longitude={form.point?.longitude ?? null} minHeight={240} />
      <LocationFields form={form} layout="profile" />
      <TabActions busy={busy} onCancel={onCancel} />
    </form>
  );
}
