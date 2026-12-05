"use client";
// #59 Personal information and #66 save error. Email cannot be changed (FR-005).
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { cityError, cleanCity, cleanPhone, nameError, phoneError } from "@/lib/validation";
import { Field } from "@/components/ui/Field";
import { TabActions } from "./TabActions";
import type { TabProps } from "./types";

export function PersonalTab({ onDirty, onSaved, onFailed, onCancel }: TabProps) {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", city: user?.city ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const set = (key: keyof typeof f) => (value: string) => {
    setF((s) => ({ ...s, [key]: value }));
    onDirty(true);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    const found = Object.fromEntries(
      Object.entries({ name: nameError(f.name), phone: phoneError(f.phone), city: cityError(f.city) }).filter(([, v]) => v),
    );
    setErrors(found);
    if (Object.keys(found).length) return onFailed();
    setBusy(true);
    try {
      setUser(await usersApi.update({ name: f.name.trim(), phone: cleanPhone(f.phone), city: cleanCity(f.city) }));
      onSaved();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setErrors(err.fields);
      onFailed();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="col" style={{ gap: 18 }} onSubmit={save} noValidate>
      <h2 className="h3">Personal information</h2>
      <div className="g2">
        <Field label="Full name" autoComplete="name" value={f.name} error={errors.name} onChange={(e) => set("name")(e.target.value)} />
        <Field label="Email" value={user.email} disabled help="Contact support to change your email" />
        <Field
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          value={f.phone}
          error={errors.phone}
          help="Used for booking updates"
          onChange={(e) => set("phone")(e.target.value)}
        />
        <Field
          label="City"
          autoComplete="address-level2"
          placeholder="e.g. Wah Cantt"
          value={f.city}
          error={errors.city}
          onChange={(e) => set("city")(e.target.value)}
        />
      </div>
      <TabActions busy={busy} onCancel={onCancel} />
    </form>
  );
}
