// Booking status badges (figure 5.6 customer branch), as the M7 and ProvRequests boards word them.
import type { BookingStatus } from "@/lib/api/listings";

export const BOOKING_BADGE: Record<BookingStatus, { label: string; cls: string }> = {
  PENDING_APPROVAL: { label: "Pending approval", cls: "b-wa" },
  ACCEPTED: { label: "Accepted · pay now", cls: "b-in" },
  PAYMENT_PENDING: { label: "Payment pending", cls: "b-of" },
  CONFIRMED: { label: "Confirmed", cls: "b-ok" },
  RENTAL_ACTIVE: { label: "Rental active", cls: "b-ok" },
  RETURNED: { label: "Returned · being checked", cls: "b-go" },
  DAMAGE_REPORTED: { label: "Damage reported", cls: "b-er" },
  DISPUTE_UNDER_REVIEW: { label: "Dispute under review", cls: "b-er" },
  DISPUTE_RESOLVED: { label: "Dispute resolved", cls: "b-mu" },
  COMPLETED: { label: "Completed", cls: "b-ok" },
  REVIEW_SUBMITTED: { label: "Completed · reviewed", cls: "b-ok" },
  REJECTED: { label: "Rejected", cls: "b-mu" },
  CANCELLED: { label: "Cancelled", cls: "b-mu" },
};

export const handoverWord = (h: string) => (h === "DELIVERY" ? "delivery" : "pickup");

// "AK" in the round avatar (#307).
export const initials = (shortName: string) =>
  shortName.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
