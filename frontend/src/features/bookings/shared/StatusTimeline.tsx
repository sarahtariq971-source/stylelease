// #209 to #218 "Status" column: the main path of figure 5.6 with the current step marked. Only the
// payment date is stored (D11), so the other steps show no time.
import type { Booking } from "@/lib/api/bookings";
import type { BookingStatus } from "@/lib/api/listings";

const STEPS = ["Requested", "Accepted by provider", "Paid · booking confirmed", "Handed over", "Returned", "Completed · deposit settled"];
const AT: Partial<Record<BookingStatus, number>> = {
  PENDING_APPROVAL: 0, ACCEPTED: 1, PAYMENT_PENDING: 1, CONFIRMED: 2, RENTAL_ACTIVE: 3, RETURNED: 4,
  DAMAGE_REPORTED: 4, DISPUTE_UNDER_REVIEW: 4, DISPUTE_RESOLVED: 5, COMPLETED: 5, REVIEW_SUBMITTED: 5,
};

export function StatusTimeline({ booking }: { booking: Booking }) {
  const at = AT[booking.status];
  const ended = booking.status === "REJECTED" ? "Rejected by provider" : booking.status === "CANCELLED" ? "Cancelled" : null;
  const paid = booking.payment ? new Date(booking.payment.date + "Z").toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
  const steps = ended ? [STEPS[0], ended] : STEPS;
  const current = ended ? 1 : at ?? 0;

  return (
    <aside className="box">
      <b className="caps">Status</b>
      <div className="tl" style={{ marginTop: 16 }}>
        {steps.map((label, i) => (
          <div key={label} className={`st ${i < current || (i === current && current === STEPS.length - 1) ? "dn" : i === current ? "cu" : ""}`}>
            <span className="dm" />
            <div>
              <b className="sm">{label}</b>
              <div className="xs mut">{i === 2 && !ended ? paid : i === current && current < STEPS.length - 1 ? "Now" : ""}</div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
