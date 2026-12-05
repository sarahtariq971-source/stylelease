"use client";
// #61 Clothing preferences (FR-008, D7). The skin-undertone note is 8th semester and left out.
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi, type Preferences } from "@/lib/api/users";
import { PreferencesFields } from "../preferences/PreferencesFields";
import { TabActions } from "./TabActions";
import type { TabProps } from "./types";

export function PreferencesTab({ onDirty, onSaved, onFailed, onCancel }: TabProps) {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    usersApi.preferences().then(setPrefs, () => setLoadFailed(true));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!prefs) return;
    setBusy(true);
    try {
      setPrefs(await usersApi.savePreferences(prefs));
      onSaved();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      onFailed();
    } finally {
      setBusy(false);
    }
  }

  if (loadFailed) {
    return (
      <div className="col" style={{ gap: 18 }}>
        <h2 className="h3">Clothing preferences</h2>
        <p className="sm mut">We couldn&apos;t load your preferences.</p>
        <button type="button" className="btn btn-s" style={{ alignSelf: "flex-start" }} onClick={onCancel}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <form className="col" style={{ gap: 18 }} onSubmit={save} noValidate>
      <h2 className="h3">Clothing preferences</h2>
      {prefs ? (
        <PreferencesFields
          value={prefs}
          onChange={(p) => {
            setPrefs(p);
            onDirty(true);
          }}
          stylesLabel="Styles"
          showColours={false}
        />
      ) : (
        <span className="spin animate-spin" aria-label="Loading" style={{ width: 28, height: 28 }} />
      )}
      <TabActions busy={busy || !prefs} onCancel={onCancel} />
    </form>
  );
}
