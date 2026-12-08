"use client";
// #346 one booking beside the list: parties, dates, handover, payment record, status history and,
// before handover, "Cancel and refund" with a reason (#460). The gateway reference is not stored.
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminBookingsApi, type AdminBookingDetail } from "@/lib/api/adminBookings";
import { bookingCode, daysLabel, pkr } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { badgeFor, depositText, paidTime, stepTime } from "./bookingLabels";

type Props = { booking: AdminBookingDetail; onCancelled: (booking: AdminBookingDetail) => void };

export function BookingCard({ booking: b, onCancelled }: Props) {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const badge = badgeFor(b);
  const ok = reason.trim().length >= 5;
  const total = (b.rentalAmount ?? 0) + (b.depositAmount ?? 0);

  async function cancel() {
    if (!ok) return setTried(true);
    setAsking(false);
    try {
      onCancelled(await adminBookingsApi.cancel(b.bookingId, reason.trim()));
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Action failed", text: err.message });
    }
  }

  return (
    <aside className="card col" style={{ gap: 14 }} aria-label={`Booking ${bookingCode(b.bookingId)}`}>
      <div className="row sp"><b>{bookingCode(b.bookingId)}</b><span className={`bdg ${badge.cls}`}>{badge.label}</span></div>
      <dl className="kv">
        <dt>Outfit</dt><dd>{b.outfit ?? "Untitled outfit"}</dd>
        <dt>Customer</dt><dd>{b.customerFullName}</dd>
        <dt>Provider</dt><dd>{b.providerName}</dd>
        <dt>Dates</dt><dd>{daysLabel(b.startDate, b.endDate)}</dd>
        <dt>Handover</dt><dd>{b.handoverOption === "DELIVERY" ? "Delivery" : "Pickup"}</dd>
      </dl>
      <div className="hr" />
      <b className="sm">Payment record</b>
      {b.paymentDate ? (
        <dl className="kv">
          <dt>Rent</dt><dd>{pkr(b.rentalAmount ?? 0)}</dd>
          <dt>Deposit ({depositText(b).toLowerCase()})</dt><dd>{pkr(b.depositAmount ?? 0)}</dd>
          <dt>Paid</dt><dd>{paidTime(b.paymentDate)}</dd>
        </dl>
      ) : (
        <p className="xs mut">Not paid yet.</p>
      )}
      {b.history.length > 0 && (
        <>
          <div className="hr" />
          <b className="sm">Status history</b>
          <div className="tl">
            {b.history.map((s, i) => (
              <div key={s.label} className={`st ${i === b.history.length - 1 ? "cu" : "dn"}`}>
                <span className="dm" /><span className="xs">{s.label} · {stepTime(s.at)}</span>
              </div>
            ))}
          </div>
        </>
      )}
      {b.cancellable && (
        <button type="button" className="btn btn-sm" style={{ border: "1px solid var(--er)", color: "var(--er)" }} onClick={() => setAsking(true)}>
          Cancel and refund
        </button>
      )}
      {asking && (
        <Dialog title={`Cancel and refund ${bookingCode(b.bookingId)}?`} danger cancelLabel="Back" confirmLabel="Cancel booking"
          text={b.paymentDate ? `Rent and deposit (${pkr(total)}) are refunded and the dates released.` : "Nothing was charged. The dates are released."}
          onCancel={() => setAsking(false)} onConfirm={cancel}>
          <div className={`fld${tried && !ok ? " err" : ""}`} style={{ marginTop: 14 }}>
            <label htmlFor="cancel-reason">Reason</label>
            <input id="cancel-reason" className="in" maxLength={500} value={reason} placeholder="Provider unavailable"
              onChange={(e) => setReason(e.target.value)} />
            {tried && !ok && <span className="msg">Write a reason of at least 5 characters</span>}
          </div>
        </Dialog>
      )}
    </aside>
  );
}
