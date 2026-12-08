// How each notification event looks (#229 to #234): title, icon tone and the action button. The
// server stores the event in `type` and the booking it is about (DECISIONS 7 Dec 2026).
import type { AppNotification } from "@/lib/api/notifications";
import type { Role } from "@/lib/api/auth";

export type Tone = "ok" | "wa" | "er" | "star" | "in";
type Action = { label: string; href: string };
type Notice = { title: string; tone: Tone; action: Action | null };

export function notice(n: AppNotification, role: Role): Notice {
  const id = n.bookingId;
  const provider = role === "CLOTHING_PROVIDER";
  const rental = (label = "View rental"): Action | null =>
    id === null ? null : provider ? { label: "Open", href: "/provider/requests" } : { label, href: `/rentals/${id}` };
  switch (n.type) {
    case "REQUEST_NEW": return { title: "New rental request", tone: "in", action: { label: "Review request", href: "/provider/requests" } };
    case "REQUEST_CANCELLED": return { title: "Request cancelled", tone: "er", action: null };
    case "BOOKING_ACCEPTED": return { title: "Booking accepted", tone: "ok", action: id ? { label: "Pay now", href: `/rentals/${id}/pay` } : null };
    case "BOOKING_REJECTED": return { title: "Request rejected", tone: "er", action: { label: "Find similar", href: "/browse" } };
    case "BOOKING_CONFIRMED": return { title: "Booking confirmed", tone: "ok", action: rental() };
    case "BOOKING_PAID": return { title: "Booking paid", tone: "ok", action: { label: "To hand over", href: "/provider/requests?tab=handover" } };
    case "BOOKING_CANCELLED": return { title: "Booking cancelled", tone: "er", action: null };
    case "REFUND_SENT": return { title: "Refund on its way", tone: "ok", action: rental("Details") };
    case "RENTAL_STARTED":
      return { title: "Rental started", tone: "ok", action: provider ? { label: "Out now", href: "/provider/requests?tab=out" } : rental() };
    case "RETURN_RECEIVED": return { title: "Outfit returned", tone: "in", action: rental("Details") };
    case "DEPOSIT_REFUNDED": return { title: "Deposit refunded", tone: "ok", action: rental("Details") };
    case "REVIEW_ASK": return { title: "How was your rental?", tone: "star", action: id ? { label: "Write review", href: `/rentals/${id}/review` } : null };
    case "REVIEW_NEW": return { title: "New review", tone: "star", action: { label: "My listings", href: "/provider/listings" } };
    case "DAMAGE_REPORTED":
      return { title: "Damage reported", tone: "er", action: provider ? { label: "Respond", href: "/provider/requests?tab=returns" } : rental("Respond") };
    case "DAMAGE_RESPONSE": return { title: "Response received", tone: "wa", action: provider ? { label: "Open", href: "/provider/requests?tab=returns" } : rental("Details") };
    case "DISPUTE_NEW": return { title: "New damage report", tone: "er", action: { label: "Review", href: "/admin/disputes" } };
    case "DISPUTE_RESOLVED": return { title: "Dispute resolved", tone: "ok", action: provider ? null : rental("View decision") };
    case "REMINDER_PICKUP":
      return { title: provider ? "Handover tomorrow" : "Pickup tomorrow", tone: "wa", action: provider ? { label: "To hand over", href: "/provider/requests?tab=handover" } : rental() };
    case "REMINDER_RETURN":
      return { title: "Return due tomorrow", tone: "wa", action: provider ? { label: "Out now", href: "/provider/requests?tab=out" } : rental("Return details") };
    case "ADMIN_CANCELLED": return { title: "Booking cancelled by StyleLease", tone: "er", action: rental("Details") };
    case "LISTING_REPORTED": return { title: "Listing reported", tone: "wa", action: { label: "Review", href: "/admin/listings" } };
    case "LISTING_FLAGGED": return { title: "Listing under review", tone: "wa", action: { label: "My listings", href: "/provider/listings" } };
    case "LISTING_FIX": return { title: "Please update your listing", tone: "wa", action: { label: "My listings", href: "/provider/listings" } };
    case "LISTING_APPROVED": return { title: "Listing live again", tone: "ok", action: { label: "My listings", href: "/provider/listings" } };
    case "LISTING_REMOVED": return { title: "Listing removed", tone: "er", action: { label: "My listings", href: "/provider/listings" } };
    case "REVIEW_REMOVED": return { title: "Review removed", tone: "er", action: null };
    case "REPORT_REVIEWED": return { title: "Report reviewed", tone: "ok", action: null };
    case "ACCOUNT_SUSPENDED": return { title: "Account suspended", tone: "er", action: null };
    case "ACCOUNT_REACTIVATED": return { title: "Account active again", tone: "ok", action: null };
    default: return { title: "Update", tone: "in", action: null };
  }
}

// "10 min ago", "3 h ago", "Yesterday", "2 days ago" (#229). Sent times are stored in UTC.
export function ago(sent: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(`${sent}Z`).getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.round(minutes / 60)} h ago`;
  const days = Math.round(minutes / (24 * 60));
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export const isToday = (sent: string) => new Date(`${sent}Z`).toDateString() === new Date().toDateString();
