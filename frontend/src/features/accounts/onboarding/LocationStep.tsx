"use client";
// #49 Location and #50 location blocked (FR-007). The map shows only the chosen point.
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { Alert } from "@/components/ui/Alert";
import { MapView } from "@/components/ui/MapView";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { LocationFields } from "../location/LocationFields";
import { toLocation, useLocationForm } from "../location/useLocationForm";

export function LocationStep({ firstName, onDone }: { firstName: string; onDone: () => void }) {
  const { user, setUser } = useAuth();
  const form = useLocationForm(
    user?.location && user.latitude !== null && user.longitude !== null
      ? { location: user.location, latitude: user.latitude, longitude: user.longitude }
      : null,
  );
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    // Leaving the area field starts the lookup; save waits for it rather than blocking the click.
    const place = await form.lookUp();
    if (!place) return;
    setSaving(true);
    setFailure("");
    try {
      setUser(await usersApi.saveLocation(toLocation(place)));
      onDone();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setFailure(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="split" style={{ marginTop: 32 }}>
      <div className="col" style={{ gap: 16 }}>
        <span className="kick">Welcome, {firstName}</span>
        <h1 className="h1">Where should we look for outfits?</h1>
        <p className="mut">We save your area so we can show outfits close to you. Your exact location is never shown to providers.</p>
        {failure && <Alert kind="er">{failure}</Alert>}
        <LocationFields form={form} layout="onboarding" />
        <SubmitButton type="button" busy={saving} busyLabel="Saving…" className="btn btn-p btn-wm" style={{ alignSelf: "flex-start" }} onClick={save}>
          Save and continue
        </SubmitButton>
      </div>
      <MapView latitude={form.point?.latitude ?? null} longitude={form.point?.longitude ?? null} minHeight={380} />
    </div>
  );
}
