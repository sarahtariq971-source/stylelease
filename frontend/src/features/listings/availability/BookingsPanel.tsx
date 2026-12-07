// "Bookings this month" on #299: who booked which dates, with the booking status.
import type { Availability, BookingStatus } from "@/lib/api/listings";
import { daysLabel } from "@/lib/format";

const BADGES: Partial<Record<BookingStatus, [string, string]>> = {
  PENDING_APPROVAL: ["b-wa", "Request pending"],
  ACCEPTED: ["b-of", "Payment pending"],
  PAYMENT_PENDING: ["b-of", "Payment pending"],
  CONFIRMED: ["b-ok", "Confirmed"],
  RENTAL_ACTIVE: ["b-in", "Rental active"],
};

export function BookingsPanel({ bookings }: { bookings: Availability["bookings"] }) {
  return (
    <div className="box col" style={{ gap: 8 }}>
      <b className="sm">Bookings this month</b>
      {bookings.length === 0 && <span className="sm mut">No bookings this month.</span>}
      {bookings.map((b) => {
        const [cls, label] = BADGES[b.status] ?? ["b-mu", b.status];
        return (
          <div key={b.bookingId} className="row sp sm">
            <span>
              {daysLabel(b.startDate, b.endDate)} · {b.customerName}
            </span>
            <span className={`bdg ${cls}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
