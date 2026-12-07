// #307 "Review this request" and the same card for later tabs: customer, outfit, dates, handover,
// what the provider earns and the deposit held, the customer's note, and accept/reject while the
// request is pending (FR-044), then the later steps (ProviderActions). Ratings "as a renter" and
// distances are not in Phase 1 data.
import type { Booking } from "@/lib/api/bookings";
import { daysLabel, pkr } from "@/lib/format";
import { BOOKING_BADGE, handoverWord, initials } from "../status";
import { ProviderActions, type ProviderAsk } from "./ProviderActions";

type Props = {
  booking: Booking;
  busy: boolean;
  onAccept: () => void;
  onReject: () => void;
  onChange: (b: Booking) => void;
  onAsk: (what: ProviderAsk) => void;
  onReport: (description: string, claim: number) => void;
};

export function RequestDetail({ booking: b, busy, onAccept, onReject, onChange, onAsk, onReport }: Props) {
  const badge = BOOKING_BADGE[b.status];
  const pending = b.status === "PENDING_APPROVAL";
  const rentals = `${b.customer.completedRentals} completed rental${b.customer.completedRentals === 1 ? "" : "s"}`;
  return (
    <section className="card card-pr col req-d" style={{ gap: 16, padding: 24 }}>
      <div className="row sp">
        {/* The "Booking SL-B-…" line above the title was removed at Khadija's request (7 Dec 2026). */}
        <h2 className="h3">{pending ? "Review this request" : "Booking details"}</h2>
        <span className={`bdg ${badge.cls}`}>{badge.label}</span>
      </div>
      <div className="row" style={{ flexWrap: "nowrap", gap: 14 }}>
        <span className="av">{initials(b.customer.shortName)}</span>
        <div>
          <b className="sm">{b.customer.shortName}</b>
          <div className="xs mut">{rentals}{b.customer.city ? ` · ${b.customer.city}` : ""}</div>
        </div>
      </div>
      <dl className="kv box">
        <dt>Outfit</dt>
        <dd>{b.listing.name} · size {b.listing.size}</dd>
        <dt>Dates</dt>
        <dd>{daysLabel(b.startDate, b.endDate)} ({b.days} days)</dd>
        <dt>Handover</dt>
        <dd>{handoverWord(b.handoverOption) === "pickup" ? "Pickup" : "Delivery"}{b.deliveryAddress ? ` · ${b.deliveryAddress}` : ""}</dd>
        <dt>You earn</dt>
        <dd>{pkr(b.amounts.rent)} rent{b.amounts.deliveryFee ? ` + ${pkr(b.amounts.deliveryFee)} delivery` : ""}</dd>
        <dt>Deposit held</dt>
        <dd>{pkr(b.amounts.deposit)}</dd>
      </dl>
      {b.customerNote && (
        <div className="alert a-go"><span><b>Customer note:</b> “{b.customerNote}”</span></div>
      )}
      {b.rejectReason && <div className="alert a-go"><span><b>Your reason:</b> {b.rejectReason}</span></div>}
      {pending && (
        <div className="row sp">
          <span className="xs mut">Dates verified free</span>
          <div className="row">
            <button type="button" className="btn btn-s" disabled={busy} onClick={onReject}>Reject</button>
            <button type="button" className="btn btn-p" disabled={busy} onClick={onAccept}>Accept request</button>
          </div>
        </div>
      )}
      {b.status === "ACCEPTED" && <p className="xs mut">Waiting for the customer to pay rent and deposit. The dates are held for her.</p>}
      {b.contactPhone && <p className="xs mut">Customer’s phone: {b.contactPhone}</p>}
      <ProviderActions key={b.bookingId} booking={b} onChange={onChange} onAsk={onAsk} onReport={onReport} />
    </section>
  );
}
