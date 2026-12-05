"use client";
// #51 Preferences (FR-008, D7: saved as JSON in BodyMeasurement.preferredStyle).
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi, type Preferences } from "@/lib/api/users";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { EMPTY_PREFERENCES, PreferencesFields } from "../preferences/PreferencesFields";

export function PreferencesStep({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const [prefs, setPrefs] = useState<Preferences>(EMPTY_PREFERENCES);
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Chips appear only after the saved choices arrive, so early clicks are not overwritten.
    usersApi.preferences().then(setPrefs, () => undefined).finally(() => setLoaded(true));
  }, []);

  async function save() {
    setSaving(true);
    setFailure("");
    try {
      await usersApi.savePreferences(prefs);
      onDone();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setFailure(err.message);
      setSaving(false);
    }
  }

  return (
    <div style={{ marginTop: 32 }} className="col">
      <span className="kick">Step 2 of 3</span>
      <h1 className="h1">What do you usually rent for?</h1>
      <p className="mut">Used to choose outfits for your home page. Change anytime in your profile.</p>
      {failure && <Alert kind="er">{failure}</Alert>}
      <div className="col" style={{ gap: 22, marginTop: 12 }}>
        {loaded ? (
          <PreferencesFields value={prefs} onChange={setPrefs} stylesLabel="Outfit types" showColours />
        ) : (
          <span className="spin animate-spin" aria-label="Loading" style={{ width: 28, height: 28 }} />
        )}
      </div>
      <div className="row sp" style={{ marginTop: 20 }}>
        <button type="button" className="btn btn-l" onClick={onBack}>
          Back
        </button>
        <SubmitButton type="button" busy={saving} busyLabel="Saving…" disabled={!loaded} onClick={save}>
          Save and continue
        </SubmitButton>
      </div>
    </div>
  );
}
