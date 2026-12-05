"use client";
// #64 Provider boutique details (D6, D8): provider type, boutique name, about, pickup address, handover options.
import { useState, type FormEvent } from "react";
import type { HandoverOption, ProviderType } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { Field } from "@/components/ui/Field";
import { Segmented } from "@/components/ui/Segmented";
import { TabActions } from "./TabActions";
import type { TabProps } from "./types";

const HANDOVER = [
  { value: "PICKUP", label: "Pickup" },
  { value: "DELIVERY", label: "Delivery" },
];

export function BoutiqueTab({ onDirty, onSaved, onFailed, onCancel }: TabProps) {
  const { user, setUser } = useAuth();
  const [type, setType] = useState<ProviderType>(user?.providerType ?? "INDIVIDUAL");
  const [f, setF] = useState({ boutiqueName: user?.boutiqueName ?? "", about: user?.about ?? "", pickupAddress: user?.pickupAddress ?? "" });
  const [handover, setHandover] = useState<string[]>(user?.handoverOptions ?? ["PICKUP"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof f) => (value: string) => {
    setF((s) => ({ ...s, [key]: value }));
    onDirty(true);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (type === "BOUTIQUE" && !f.boutiqueName.trim()) found.boutiqueName = "Enter your boutique name";
    if (!handover.length) found.handoverOptions = "Choose at least one handover option";
    setErrors(found);
    if (Object.keys(found).length) return onFailed();
    setBusy(true);
    try {
      setUser(
        await usersApi.update({
          providerType: type,
          boutiqueName: type === "BOUTIQUE" ? f.boutiqueName.trim() : null,
          about: f.about.trim() || null,
          pickupAddress: f.pickupAddress.trim() || null,
          handoverOptions: handover as HandoverOption[],
        }),
      );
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
      <h2 className="h3">Boutique details</h2>
      <div className="g2">
        <div className="fld">
          Provider type
          <Segmented
            name="providerType"
            value={type}
            onChange={(v) => {
              setType(v);
              onDirty(true);
            }}
            options={[
              { value: "INDIVIDUAL", label: "Individual" },
              { value: "BOUTIQUE", label: "Boutique" },
            ]}
          />
        </div>
        {type === "BOUTIQUE" && (
          <Field label="Boutique name" value={f.boutiqueName} error={errors.boutiqueName} onChange={(e) => set("boutiqueName")(e.target.value)} />
        )}
        <Field label={type === "BOUTIQUE" ? "About your boutique" : "About you"} error={errors.about} className="[grid-column:1/-1]">
          <textarea className="in" value={f.about} maxLength={1000} onChange={(e) => set("about")(e.target.value)} />
        </Field>
        <Field
          label="Pickup address"
          value={f.pickupAddress}
          error={errors.pickupAddress}
          help="Shown to customers only after a booking is confirmed"
          onChange={(e) => set("pickupAddress")(e.target.value)}
        />
        <div className={`fld${errors.handoverOptions ? " err" : ""}`}>
          Handover options
          <ChipGroup
            label="Handover options"
            options={HANDOVER}
            selected={handover}
            onChange={(v) => {
              setHandover(v);
              onDirty(true);
            }}
          />
          {errors.handoverOptions && <span className="msg">{errors.handoverOptions}</span>}
        </div>
      </div>
      <TabActions busy={busy} onCancel={onCancel} />
    </form>
  );
}
