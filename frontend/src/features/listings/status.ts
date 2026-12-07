// Listing status badges (#267 to #271) and the "missing information" wording (#284, figure 5.5.3).
import type { Listing } from "@/lib/api/listings";
import { daysLabel } from "@/lib/format";

// Short phrases joined into "Fix 3 things before publishing: add at least 3 photos, …" (#284).
export const MISSING_PHRASES: Record<string, string> = {
  photos: "add at least 3 photos",
  name: "add an outfit name",
  category: "choose a category",
  size: "choose a size",
  color: "choose a colour",
  occasions: "choose at least one occasion",
  description: "add a description",
  rentalPrice: "set a rental price",
  securityDeposit: "set a security deposit",
  handoverOptions: "choose pickup or delivery",
  deliveryFee: "set a delivery fee",
};

// Field messages, as #284 shows under each field ("Choose a size", "Set a price").
export const MISSING_FIELD_MESSAGES: Record<string, string> = {
  name: "Add an outfit name",
  category: "Choose a category",
  size: "Choose a size",
  color: "Choose a colour",
  occasions: "Choose at least one occasion",
  description: "Add a description",
  rentalPrice: "Set a price",
  securityDeposit: "Set a deposit",
  handoverOptions: "Choose at least one",
  deliveryFee: "Set a delivery fee",
};

export function missingSentence(missing: string[]) {
  const parts = missing.map((m) => MISSING_PHRASES[m] ?? m);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, and ${parts.at(-1)}` : parts[0];
  return `Fix ${missing.length} thing${missing.length === 1 ? "" : "s"} before publishing: ${list}.`;
}

const PRICE_FIELDS = ["rentalPrice", "securityDeposit", "handoverOptions", "deliveryFee"];

// "Draft · photos missing" as the board's draft rows say what still blocks publishing.
function draftNote(missing: string[]) {
  if (!missing.length) return "Draft · ready to publish";
  if (missing.includes("photos")) return "Draft · photos missing";
  return missing.every((m) => PRICE_FIELDS.includes(m)) ? "Draft · price missing" : "Draft · details missing";
}

export function statusBadge(l: Listing): { cls: string; label: string } {
  switch (l.status) {
    case "ACTIVE":
      return { cls: "b-ok", label: "Active" };
    case "BOOKED":
      return { cls: "b-in", label: "Booked" };
    case "FLAGGED":
      return { cls: "b-wa", label: "Flagged · under review" };
    case "REMOVED":
      return { cls: "b-mu", label: "Removed" };
    default:
      return { cls: "b-mu", label: draftNote(l.missing) };
  }
}

export function nextBookingText(l: Listing) {
  if (l.status === "DRAFT") return "Not published";
  if (l.status === "FLAGGED") return "Hidden";
  if (l.status === "REMOVED") return "—";
  return l.nextBooking ? daysLabel(l.nextBooking.startDate, l.nextBooking.endDate) : "—";
}

export const listingTitle = (l: Pick<Listing, "name">) => l.name || "Untitled outfit";
