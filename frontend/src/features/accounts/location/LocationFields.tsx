"use client";
// Location inputs shared by onboarding (#49, #50) and profile (#60). The browser permission is
// explained first (#433); a refusal shows the blocked alert (#50). No search radius (8th semester).
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import type { LocationForm } from "./useLocationForm";

type Props = { form: LocationForm; layout: "onboarding" | "profile" };

export function LocationFields({ form, layout }: Props) {
  const [asking, setAsking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const onboarding = layout === "onboarding";
  const locate = (
    <button
      type="button"
      className={onboarding ? "btn btn-p btn-w" : "btn btn-l"}
      style={onboarding ? undefined : { alignSelf: "flex-start" }}
      disabled={form.busy}
      onClick={() => setAsking(true)}
    >
      Use my current location
    </button>
  );

  return (
    <>
      {form.blocked && (
        <Alert kind="wa">
          Location access is blocked in your browser. Type your area below, or allow location in browser settings.
        </Alert>
      )}
      {onboarding && !form.blocked && (
        <>
          {locate}
          <p className="sm mut">Or type your area instead</p>
        </>
      )}
      <Field label={onboarding ? "Area or address" : "Area"} error={form.error}>
        <input
          ref={input}
          className="in"
          value={form.area}
          placeholder="e.g. Lalarukh, Wah Cantt"
          autoComplete="street-address"
          onChange={(e) => form.setArea(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              form.lookUp();
            }
          }}
          onBlur={() => form.area.trim() && form.lookUp()}
        />
      </Field>
      {!onboarding && locate}
      {asking && (
        <Dialog
          title="Allow location?"
          text="We use your location only to fill in your area. You can type an area instead."
          cancelLabel="Type my area"
          confirmLabel="Allow location"
          onCancel={() => {
            setAsking(false);
            input.current?.focus();
          }}
          onConfirm={() => {
            setAsking(false);
            form.locate();
          }}
        />
      )}
    </>
  );
}
