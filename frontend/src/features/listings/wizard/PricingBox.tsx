"use client";
// #283 Price, deposit and handover (FR-014): one price for 3 days (D5), the refundable deposit,
// pickup and/or delivery with a delivery fee, and a link to the availability calendar (FR-015).
import type { HandoverOption } from "@/lib/api/auth";
import { HANDOVER_LABELS } from "@/lib/options";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { Field } from "@/components/ui/Field";
import type { Errors, ListingForm } from "./listingForm";

type Props = {
  form: ListingForm;
  errors: Errors;
  availabilityText: string;
  onChange: (changes: Partial<ListingForm>) => void;
  onEditCalendar: () => void;
};

const HANDOVER = (Object.keys(HANDOVER_LABELS) as HandoverOption[]).map((v) => ({ value: v, label: HANDOVER_LABELS[v] }));

export function PricingBox({ form, errors, availabilityText, onChange, onEditCalendar }: Props) {
  const money = { inputMode: "numeric" as const, placeholder: "e.g. 5,500" };
  return (
    <section className="box col" style={{ gap: 16 }}>
      <b>Price, deposit and handover</b>
      <div className="g3" style={{ gap: 14 }}>
        <Field label="3 days (PKR)" {...money} value={form.rentalPrice} error={errors.rentalPrice}
          onChange={(e) => onChange({ rentalPrice: e.target.value })} />
        <Field label="Security deposit (PKR)" {...money} value={form.securityDeposit}
          error={errors.securityDeposit} help="Refunded after a clean return"
          onChange={(e) => onChange({ securityDeposit: e.target.value })} />
        <div className={`fld${errors.handoverOptions ? " err" : ""}`}>
          <span>Handover</span>
          <ChipGroup label="Handover" options={HANDOVER} selected={form.handoverOptions}
            onChange={(v) => onChange({ handoverOptions: v as HandoverOption[] })} />
          {errors.handoverOptions && <span className="msg">{errors.handoverOptions}</span>}
        </div>
        {form.handoverOptions.includes("DELIVERY") && (
          <Field label="Delivery fee (PKR)" inputMode="numeric" placeholder="e.g. 300" value={form.deliveryFee}
            error={errors.deliveryFee} help="Enter 0 for free delivery"
            onChange={(e) => onChange({ deliveryFee: e.target.value })} />
        )}
      </div>
      <div className="row sp alert a-go">
        <span>{availabilityText}</span>
        <button type="button" className="btn btn-s btn-sm" onClick={onEditCalendar}>
          Edit calendar
        </button>
      </div>
    </section>
  );
}
