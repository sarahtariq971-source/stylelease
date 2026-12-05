"use client";
// #62 Body measurements with "Delete my measurements" (#436). FR-006; shoulder left out (D7).
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi, type Preferences } from "@/lib/api/users";
import { Dialog } from "@/components/ui/Dialog";
import { MeasurementFields, parseMeasurements, toText, type MeasurementText } from "../preferences/MeasurementFields";
import { TabActions } from "./TabActions";
import type { TabProps } from "./types";

const EMPTY: MeasurementText = { height: "", bust: "", waist: "", hips: "" };

export function MeasurementsTab({ onDirty, onSaved, onFailed, onCancel }: TabProps) {
  const [text, setText] = useState<MeasurementText>(EMPTY);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Fields appear only after the saved values arrive, so nothing typed early is overwritten.
    Promise.allSettled([usersApi.measurements(), usersApi.preferences()]).then(([m, p]) => {
      if (m.status === "fulfilled") setText(toText(m.value));
      if (p.status === "fulfilled") setPrefs(p.value);
      setLoaded(true);
    });
  }, []);

  async function store(value: MeasurementText, toast?: { title: string; text: string }) {
    const parsed = parseMeasurements(value);
    setErrors(parsed.errors);
    if (!parsed.value) return onFailed();
    setBusy(true);
    try {
      setText(toText(await usersApi.saveMeasurements(parsed.value)));
      if (prefs) await usersApi.savePreferences(prefs);
      onSaved(toast);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setErrors(err.fields);
      onFailed();
    } finally {
      setBusy(false);
    }
  }

  const hasAny = Object.values(text).some((v) => v.trim());

  return (
    <form
      className="col"
      style={{ gap: 18 }}
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        store(text);
      }}
    >
      <h2 className="h3">Body measurements</h2>
      <p className="sm mut">Used only for size matching. Private to you.</p>
      {loaded ? (
        <MeasurementFields
          grid="g3"
          value={text}
          errors={errors}
          onChange={(v) => {
            setText(v);
            onDirty(true);
          }}
          size={prefs?.size ?? null}
          onSizeChange={(size) => {
            if (prefs) setPrefs({ ...prefs, size });
            onDirty(true);
          }}
        />
      ) : (
        <span className="spin animate-spin" aria-label="Loading" style={{ width: 28, height: 28 }} />
      )}
      {hasAny && (
        <button type="button" className="btn btn-l" style={{ alignSelf: "flex-start", color: "var(--er)" }} onClick={() => setConfirmDelete(true)}>
          Delete my measurements
        </button>
      )}
      <TabActions busy={busy} disabled={!loaded} onCancel={onCancel} />
      {confirmDelete && (
        <Dialog
          title="Delete your measurements?"
          text="You can add them again anytime."
          cancelLabel="Cancel"
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            store(EMPTY, { title: "Measurements deleted", text: "Your measurements were removed." });
          }}
        />
      )}
    </form>
  );
}
