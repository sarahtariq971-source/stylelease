"use client";
// Body measurements (#52 onboarding, #62 profile) with range checks (FR-006). Shoulder is left out (D7).
import type { Measurements } from "@/lib/api/users";
import { MEASUREMENT_FIELDS, SIZES } from "@/lib/options";
import { Field, SelectField } from "@/components/ui/Field";

export type MeasurementText = Record<keyof Measurements, string>;

export function toText(m: Measurements): MeasurementText {
  const s = (v: number | null) => (v === null ? "" : String(v));
  return { height: s(m.height), bust: s(m.bust), waist: s(m.waist), hips: s(m.hips) };
}

// Returns the numbers to save, or the field errors the board shows ("Looks too large. Enter a value between ...").
export function parseMeasurements(t: MeasurementText): { value?: Measurements; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const value = {} as Measurements;
  for (const f of MEASUREMENT_FIELDS) {
    const raw = t[f.key].trim();
    if (!raw) {
      value[f.key] = null;
      continue;
    }
    const n = Number(raw);
    if (!Number.isFinite(n)) errors[f.key] = `Enter a number between ${f.min} and ${f.max}`;
    else if (n < f.min) errors[f.key] = `Looks too small. Enter a value between ${f.min} and ${f.max}`;
    else if (n > f.max) errors[f.key] = `Looks too large. Enter a value between ${f.min} and ${f.max}`;
    else value[f.key] = f.key === "height" ? Math.round(n) : Math.round(n * 10) / 10;
  }
  return Object.keys(errors).length ? { errors } : { value, errors };
}

type Props = {
  value: MeasurementText;
  onChange: (v: MeasurementText) => void;
  errors: Record<string, string>;
  size: string | null;
  onSizeChange: (size: string | null) => void;
  grid: "g2" | "g3";
};

export function MeasurementFields({ value, onChange, errors, size, onSizeChange, grid }: Props) {
  return (
    <div className={grid} style={{ marginTop: 8 }}>
      {MEASUREMENT_FIELDS.map((f) => (
        <Field
          key={f.key}
          label={f.label}
          inputMode="decimal"
          value={value[f.key]}
          error={errors[f.key]}
          onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
        />
      ))}
      <SelectField label="Usual size" value={size ?? ""} options={SIZES} placeholder="Choose a size" onChange={(v) => onSizeChange(v || null)} />
    </div>
  );
}
