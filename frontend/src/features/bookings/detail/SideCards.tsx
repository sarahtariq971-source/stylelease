// #209 to #218 right column and handover box: the outfit with rent, deposit and deposit status; the
// pickup or delivery details (FR-047; addresses and phone only after payment, no map in Phase 1); and
// "Need help?" with report and cancel where figure 5.6 allows them.
import type { Booking } from "@/lib/api/bookings";
import { longDay, pkr } from "@/lib/format";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

const DEPOSIT = { HELD: "Held", REFUNDED: "Refunded", PARTLY_REFUNDED: "Partly refunded" };

export function OrderCard({ booking: b }: { booking: Booking }) {
  const deposit = b.payment ? DEPOSIT[b.payment.depositStatus] : "Not charged";
  return (
    <div className="card card-pr col" style={{ gap: 14 }}>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <ListingPhoto url={b.listing.coverUrl ?? undefined} small style={{ width: 70 }} />
        <div><b className="sm">{b.listing.name}</b><div className="xs mut">Size {b.listing.size}</div></div>
      </div>
      <div className="hr" />
      <dl className="kv">
        <dt>Rent · {b.days} days</dt><dd>{pkr(b.amounts.rent)}</dd>
        {b.amounts.deliveryFee > 0 && <><dt>Delivery</dt><dd>{pkr(b.amounts.deliveryFee)}</dd></>}
        <dt>Deposit</dt><dd>{pkr(b.amounts.deposit)}</dd>
        <dt>Deposit status</dt><dd><span className="bdg b-mu">{deposit}</span></dd>
      </dl>
    </div>
  );
}

export function HandoverDetails({ booking: b }: { booking: Booking }) {
  const later = "Shared after payment";
  const pickup = b.handoverOption === "PICKUP";
  return (
    <div className="box col" style={{ gap: 12 }}>
      <b>{pickup ? "Pickup details" : "Delivery details"}</b>
      <dl className="kv">
        <dt>Where</dt><dd>{pickup ? b.pickupAddress ?? `${b.listing.providerName}${b.listing.providerCity ? `, ${b.listing.providerCity}` : ""} · ${later.toLowerCase()}` : b.deliveryAddress ?? "Your profile address"}</dd>
        <dt>When</dt><dd>{longDay(b.startDate)}</dd>
        <dt>Return</dt><dd>{longDay(b.endDate)}</dd>
        <dt>Contact</dt><dd>{b.contactPhone ?? (b.payment ? "Not shared after the rental" : later)}</dd>
      </dl>
    </div>
  );
}

type HelpProps = { booking: Booking; onReport: () => void; onCancel: () => void };

export function HelpCard({ booking: b, onReport, onCancel }: HelpProps) {
  const canCancel = b.status === "PENDING_APPROVAL" || b.status === "CONFIRMED";
  return (
    <div className="box col" style={{ gap: 14, alignItems: "center" }}>
      <b style={{ alignSelf: "flex-start" }}>Need help?</b>
      {b.status === "RENTAL_ACTIVE" && <button type="button" className="btn btn-l" onClick={onReport}>Report damage</button>}
      {canCancel ? (
        <button type="button" className="btn btn-l" style={{ color: "var(--er)" }} onClick={onCancel}>
          {b.status === "PENDING_APPROVAL" ? "Cancel request" : "Cancel booking"}
        </button>
      ) : (
        <span className="xs mut">Cancellation not available</span>
      )}
    </div>
  );
}
