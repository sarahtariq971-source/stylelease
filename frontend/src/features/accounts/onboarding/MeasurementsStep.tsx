"use client";
// #52 Measurements, optional, with range errors (FR-006). Usual size is saved with the preferences.
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi, type Preferences } from "@/lib/api/users";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { MeasurementFields, parseMeasurements, toText, type MeasurementText } from "../preferences/MeasurementFields";
import { MeasureGuide } from "./MeasureGuide";

export function MeasurementsStep({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const [text, setText] = useState<MeasurementText>({ height: "", bust: "", waist: "", hips: "" });
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Fields appear only after the saved values arrive, so nothing typed early is overwritten.
    Promise.allSettled([usersApi.measurements(), usersApi.preferences()]).then(([m, p]) => {
      if (m.status === "fulfilled") setText(toText(m.value));
      if (p.status === "fulfilled") setPrefs(p.value);
      setLoaded(true);
    });
  }, []);

  async function finish() {
    const parsed = parseMeasurements(text);
    setErrors(parsed.errors);
    if (!parsed.value) return;
    setSaving(true);
    setFailure("");
    try {
      await usersApi.saveMeasurements(parsed.value);
      if (prefs) await usersApi.savePreferences(prefs);
      onDone();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setErrors(err.fields);
      setFailure(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="split" style={{ marginTop: 32 }}>
      <div className="col">
        <span className="kick">Step 3 of 3 · optional</span>
        <h1 className="h1">Your measurements</h1>
        <p className="mut">Used for better size matches. Only you can see them.</p>
        {failure && <Alert kind="er">{failure}</Alert>}
        {loaded ? (
          <MeasurementFields
            grid="g2"
            value={text}
            onChange={setText}
            errors={errors}
            size={prefs?.size ?? null}
            onSizeChange={(size) => prefs && setPrefs({ ...prefs, size })}
          />
        ) : (
          <span className="spin animate-spin" aria-label="Loading" style={{ width: 28, height: 28 }} />
        )}
        <div className="row sp" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-l" onClick={onBack}>
            Back
          </button>
          <SubmitButton type="button" busy={saving} busyLabel="Saving…" disabled={!loaded} onClick={finish}>
            Finish
          </SubmitButton>
        </div>
      </div>
      <MeasureGuide />
    </div>
  );
}
