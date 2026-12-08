// Wording of the booking monitor (#345, #346): status chips, the overdue badge and deposit states.
import type { AdminBookingRow, BookingFilter, DepositStatus } from "@/lib/api/adminBookings";
import { BOOKING_BADGE } from "@/features/bookings/status";

export const FILTER_CHIPS: [BookingFilter, string][] = [
  ["all", "All"], ["pending", "Pending"], ["payment", "Payment pending"], ["confirmed", "Confirmed"],
  ["active", "Active"], ["overdue", "Overdue"], ["disputed", "Disputed"],
];

export function badgeFor(r: AdminBookingRow) {
  if (r.overdueDays > 0) return { label: `Overdue · ${r.overdueDays} day${r.overdueDays === 1 ? "" : "s"}`, cls: "b-er" };
  return BOOKING_BADGE[r.status];
}

export function depositText(r: AdminBookingRow) {
  const words: Record<DepositStatus, string> = { HELD: "Held", REFUNDED: "Refunded", PARTLY_REFUNDED: "Partly refunded" };
  if (!r.depositStatus) return "—";
  return r.depositStatus === "HELD" && (r.status === "DAMAGE_REPORTED" || r.status === "DISPUTE_UNDER_REVIEW") ? "On hold" : words[r.depositStatus];
}

// Stored times are UTC: "8 Dec 10:12", and "8 Dec, 2:05 pm" for the payment.
export const stepTime = (utc: string) =>
  new Date(`${utc}Z`).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "");
export const paidTime = (utc: string) =>
  new Date(`${utc}Z`).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
