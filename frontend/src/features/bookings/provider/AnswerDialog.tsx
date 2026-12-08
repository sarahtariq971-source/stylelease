"use client";
// Accept (#450) or reject with a reason shared with the customer (#451, D10). Used by Requests and
// rentals (#307) and by the dashboard's "Needs your action" list (#261).
import type { Booking } from "@/lib/api/bookings";
import { daysLabel } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { handoverWord } from "../status";

export type Answer = "accept" | "reject";

type Props = {
  kind: Answer;
  booking: Booking;
  reason: string;
  onReason: (reason: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function AnswerDialog({ kind, booking, reason, onReason, onCancel, onConfirm }: Props) {
  const who = booking.customer.shortName;
  if (kind === "accept") {
    return (
      <Dialog title="Accept this request?" cancelLabel="Cancel" confirmLabel="Accept"
        text={`${who} · ${daysLabel(booking.startDate, booking.endDate)} · ${handoverWord(booking.handoverOption)}. She can then pay; the dates are held for her.`}
        onCancel={onCancel} onConfirm={onConfirm} />
    );
  }
  return (
    <Dialog title="Reject this request?" danger cancelLabel="Cancel" confirmLabel="Reject"
      text={`${who} will be told. Nothing is charged.`} onCancel={onCancel} onConfirm={onConfirm}>
      <div style={{ marginTop: 14 }}>
        <Field label="Reason (shared with customer)" maxLength={255} value={reason} placeholder="e.g. Outfit is being altered"
          onChange={(e) => onReason(e.target.value)} />
      </div>
    </Dialog>
  );
}
