"use client";
// #282 Details (FR-013): outfit name, category, size, colour, occasions and description. Colour
// sits here because the AI step that filled it is 8th semester (DECISIONS 6 Dec 2026); it is typed
// freely, not chosen from a list (DECISIONS 8 Dec 2026).
import { useId } from "react";
import { LISTING_CATEGORIES, LISTING_OCCASIONS, SIZES } from "@/lib/options";
import { asOptions, ChipGroup } from "@/components/ui/ChipGroup";
import { Field, SelectField } from "@/components/ui/Field";
import type { Errors, ListingForm } from "./listingForm";

type Props = { form: ListingForm; errors: Errors; onChange: (changes: Partial<ListingForm>) => void };

export function DetailsBox({ form, errors, onChange }: Props) {
  const id = useId();
  return (
    <section className="box col" style={{ gap: 16 }}>
      <b>Details</b>
      <div className="g2" style={{ gap: 14 }}>
        <Field label="Outfit name" placeholder="e.g. Mehndi Gharara Set" maxLength={100} value={form.name} error={errors.name}
          onChange={(e) => onChange({ name: e.target.value })} />
        <SelectField label="Category" placeholder="Choose category" options={LISTING_CATEGORIES} value={form.category}
          error={errors.category} onChange={(category) => onChange({ category })} />
        <SelectField label="Size" placeholder="Choose size" options={SIZES} value={form.size} error={errors.size}
          onChange={(size) => onChange({ size })} />
        <Field label="Colour" placeholder="e.g. Mustard with green" maxLength={30} value={form.color}
          error={errors.color} onChange={(e) => onChange({ color: e.target.value })} />
        <div className={`fld${errors.occasions ? " err" : ""}`} style={{ gridColumn: "1/-1" }}>
          <span>Occasions</span>
          <ChipGroup label="Occasions" options={asOptions(LISTING_OCCASIONS)} selected={form.occasions}
            onChange={(occasions) => onChange({ occasions })} />
          {errors.occasions && <span className="msg">{errors.occasions}</span>}
        </div>
        <div className={`fld${errors.description ? " err" : ""}`} style={{ gridColumn: "1/-1" }}>
          <label htmlFor={`${id}-d`}>Description</label>
          <textarea id={`${id}-d`} className="in" maxLength={2000} value={form.description}
            placeholder="Fabric, pieces included, work and care, for example: mustard organza kurti with gota-work gharara and dupatta."
            onChange={(e) => onChange({ description: e.target.value })} />
          {errors.description && <span className="msg">{errors.description}</span>}
        </div>
      </div>
    </section>
  );
}
