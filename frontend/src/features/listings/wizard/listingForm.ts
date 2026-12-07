// Form values for the listing wizard (#282, #283) and their conversion to and from the API.
// Prices are typed as text so "5,500" works; they are sent as whole rupees (CONVENTIONS).
import type { HandoverOption } from "@/lib/api/auth";
import type { Listing, ListingInput } from "@/lib/api/listings";
import { MISSING_FIELD_MESSAGES } from "../status";

export type ListingForm = {
  name: string;
  description: string;
  category: string;
  size: string;
  color: string;
  occasions: string[];
  rentalPrice: string;
  securityDeposit: string;
  handoverOptions: HandoverOption[];
  deliveryFee: string;
};

export type Errors = Record<string, string>;

export const EMPTY_FORM: ListingForm = {
  name: "",
  description: "",
  category: "",
  size: "",
  color: "",
  occasions: [],
  rentalPrice: "",
  securityDeposit: "",
  handoverOptions: [],
  deliveryFee: "",
};

const money = (n: number | null) => (n == null ? "" : n.toLocaleString("en-US"));

export function toForm(l: Listing): ListingForm {
  return {
    name: l.name ?? "",
    description: l.description ?? "",
    category: l.category ?? "",
    size: l.size ?? "",
    color: l.color ?? "",
    occasions: l.occasions,
    rentalPrice: money(l.rentalPrice),
    securityDeposit: money(l.securityDeposit),
    handoverOptions: l.handoverOptions,
    deliveryFee: money(l.deliveryFee),
  };
}

const MONEY_FIELDS = ["rentalPrice", "securityDeposit", "deliveryFee"] as const;
const digits = (s: string) => s.replace(/[\s,]/g, "");

// Only the format is checked here; ranges and choices are checked by the backend.
export function formatErrors(f: ListingForm): Errors {
  const errors: Errors = {};
  for (const key of MONEY_FIELDS) {
    if (digits(f[key]) && !/^\d+$/.test(digits(f[key]))) errors[key] = "Enter a whole amount in rupees, like 5,500";
  }
  return errors;
}

export function toInput(f: ListingForm): ListingInput {
  const text = (s: string) => s.trim() || null;
  const num = (s: string) => (digits(s) ? Number(digits(s)) : null);
  const delivery = f.handoverOptions.includes("DELIVERY");
  return {
    name: text(f.name),
    description: text(f.description),
    category: f.category || null,
    size: f.size || null,
    color: f.color || null,
    occasions: f.occasions,
    rentalPrice: num(f.rentalPrice),
    securityDeposit: num(f.securityDeposit),
    handoverOptions: f.handoverOptions,
    // A fee typed before delivery was unticked is not kept.
    deliveryFee: delivery ? num(f.deliveryFee) : null,
  };
}

// The backend marks fields that block publishing as "Required"; show the designed message instead.
export function serverErrors(fields: Record<string, string>): Errors {
  return Object.fromEntries(
    Object.entries(fields).map(([k, v]) => [k, v === "Required" ? (MISSING_FIELD_MESSAGES[k] ?? v) : v]),
  );
}

export function missingErrors(missing: string[]): Errors {
  return Object.fromEntries(missing.filter((m) => m !== "photos").map((m) => [m, MISSING_FIELD_MESSAGES[m] ?? "Required"]));
}
