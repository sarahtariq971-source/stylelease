// Status badges of the admin listings board (#336): Active, Booked, Flagged, Draft, Removed.
import type { ListingStatus } from "@/lib/api/listings";

export const ADMIN_LISTING_BADGE: Record<ListingStatus, { label: string; cls: string }> = {
  ACTIVE: { label: "Active", cls: "b-ok" },
  BOOKED: { label: "Booked", cls: "b-in" },
  FLAGGED: { label: "Flagged", cls: "b-wa" },
  DRAFT: { label: "Draft", cls: "b-mu" },
  REMOVED: { label: "Removed", cls: "b-er" },
};

// Stored times are UTC; "5 Dec" in the reports list, "4 Jun 2026" for the listed day.
export const shortDay = (utc: string) => new Date(`${utc}Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const longDay = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
