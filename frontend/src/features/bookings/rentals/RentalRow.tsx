// One row of My rentals (#199 to #202): outfit, provider and handover, booking code, status with a
// short line, the next action (Write review once completed, F16) and Details.
import Link from "next/link";
import type { Booking } from "@/lib/api/bookings";
import { bookingCode, longDay, pkr } from "@/lib/format";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { BOOKING_BADGE } from "../status";

function line(b: Booking): string {
  const refund = b.payment ? b.payment.depositAmount - (b.damage?.providerAmount ?? 0) : 0;
  switch (b.status) {
    case "PENDING_APPROVAL": return "Waiting for the provider";
    case "ACCEPTED": return "Pay to confirm";
    case "PAYMENT_PENDING": return "Payment not finished";
    case "CONFIRMED": return `${b.handoverOption === "PICKUP" ? "Pickup" : "Delivery"} ${longDay(b.startDate)}`;
    case "RENTAL_ACTIVE": return `Return by ${longDay(b.endDate)}`;
    case "RETURNED": return "Awaiting provider check";
    case "DAMAGE_REPORTED":
    case "DISPUTE_UNDER_REVIEW": return "Deposit held during review";
    case "REJECTED": return b.rejectReason ? `Provider: ${b.rejectReason}` : "Not accepted";
    case "CANCELLED": return b.payment ? `You cancelled · ${pkr(b.payment.rentalAmount + b.payment.depositAmount)} refunded` : "You cancelled";
    case "REVIEW_SUBMITTED": return `Reviewed · ★ ${b.review?.rating ?? ""}`;
    default: return b.damage?.status === "RESOLVED" ? `${pkr(b.damage.providerAmount ?? 0)} kept · ${pkr(refund)} refunded` : "Deposit refunded";
  }
}

function action(b: Booking): { label: string; href: string; primary?: boolean } | null {
  const detail = `/rentals/${b.bookingId}`;
  switch (b.status) {
    case "ACCEPTED":
    case "PAYMENT_PENDING": return { label: "Pay now", href: `${detail}/pay`, primary: true };
    case "CONFIRMED": return { label: "Upload handover photos", href: detail, primary: true };
    case "RENTAL_ACTIVE": return { label: "Return details", href: detail };
    case "REJECTED": return { label: "Find similar", href: "/browse" };
    case "COMPLETED": return { label: "Write review", href: `${detail}/review`, primary: true };
    case "REVIEW_SUBMITTED":
    case "CANCELLED": return { label: "Rent again", href: `/outfits/${b.listing.listingId}` };
    default: return null;
  }
}

export function RentalRow({ booking: b }: { booking: Booking }) {
  const badge = BOOKING_BADGE[b.status];
  const next = action(b);
  return (
    <div className="rr">
      <ListingPhoto url={b.listing.coverUrl ?? undefined} style={{ width: "100%" }} />
      <div>
        <b>{b.listing.name}</b>
        <div className="sm mut">{b.listing.providerName} · {b.handoverOption === "PICKUP" ? "Pickup" : "Delivery"}</div>
        <div className="sm mut">Booking {bookingCode(b.bookingId)}</div>
      </div>
      <div className="col" style={{ gap: 6, alignItems: "flex-start" }}>
        <span className={`bdg ${badge.cls}`}>{badge.label}</span>
        <span className="sm mut">{line(b)}</span>
      </div>
      <div className="row ac" style={{ flexWrap: "nowrap", justifyContent: "flex-end" }}>
        {next && <Link href={next.href} className={`btn btn-sm ${next.primary ? "btn-p" : "btn-s"}`}>{next.label}</Link>}
        <Link href={`/rentals/${b.bookingId}`} className="btn btn-l">Details</Link>
      </div>
    </div>
  );
}
