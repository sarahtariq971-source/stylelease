"use client";
// "Remove review" confirmation: the reason is required and sent to the customer.
import { useState } from "react";
import type { AdminReviewRow } from "@/lib/api/adminReviews";
import { Dialog } from "@/components/ui/Dialog";

type Props = { review: AdminReviewRow; onCancel: () => void; onRemove: (reason: string) => void };

export function RemoveReviewDialog({ review, onCancel, onRemove }: Props) {
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const ok = reason.trim().length >= 5;
  return (
    <Dialog title="Remove this review?" danger cancelLabel="Cancel" confirmLabel="Remove review" onCancel={onCancel}
      text={`${review.customerName}’s ${review.rating}★ review of ${review.outfit ?? "this outfit"} is deleted and the ratings are worked out again. This can’t be undone.`}
      onConfirm={() => (ok ? onRemove(reason.trim()) : setTried(true))}>
      <div className={`fld${tried && !ok ? " err" : ""}`} style={{ marginTop: 14 }}>
        <label htmlFor="review-reason">Reason (sent to the customer)</label>
        <input id="review-reason" className="in" maxLength={500} value={reason} placeholder="Offensive language"
          onChange={(e) => setReason(e.target.value)} />
        {tried && !ok && <span className="msg">Write a reason of at least 5 characters</span>}
      </div>
    </Dialog>
  );
}
