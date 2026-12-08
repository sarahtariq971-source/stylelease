// /api/listings calls for a provider's own listings, photos and calendar (FR-011 to FR-018).
import type { HandoverOption } from "./auth";
import { api } from "./client";
import type { Rating } from "./outfits";

export type ListingStatus = "DRAFT" | "ACTIVE" | "BOOKED" | "FLAGGED" | "REMOVED";
export type BookingStatus =
  | "PENDING_APPROVAL"
  | "ACCEPTED"
  | "PAYMENT_PENDING"
  | "CONFIRMED"
  | "RENTAL_ACTIVE"
  | "RETURNED"
  | "DAMAGE_REPORTED"
  | "DISPUTE_UNDER_REVIEW"
  | "DISPUTE_RESOLVED"
  | "COMPLETED"
  | "REVIEW_SUBMITTED"
  | "REJECTED"
  | "CANCELLED";

export type DateRange = { startDate: string; endDate: string };

export type Listing = {
  listingId: number;
  status: ListingStatus;
  name: string | null;
  description: string | null;
  category: string | null;
  size: string | null;
  color: string | null;
  occasions: string[];
  rentalPrice: number | null;
  securityDeposit: number | null;
  handoverOptions: HandoverOption[];
  deliveryFee: number | null;
  images: { imageNo: number; url: string }[];
  missing: string[];
  nextBooking: DateRange | null;
  hasActiveBooking: boolean;
  rating: Rating;
};

export type ListingInput = Partial<{
  name: string | null;
  description: string | null;
  category: string | null;
  size: string | null;
  color: string | null;
  occasions: string[];
  rentalPrice: number | null;
  securityDeposit: number | null;
  handoverOptions: HandoverOption[];
  deliveryFee: number | null;
}>;

export type Tab = "all" | "active" | "drafts" | "flagged" | "removed";
export type ListingCounts = Record<Tab, number>;

export type Availability = {
  blocked: (DateRange & { slotNo: number })[];
  bookings: (DateRange & { bookingId: number; status: BookingStatus; customerName: string })[];
};

export const listingsApi = {
  mine: (status: Tab, search: string) =>
    api<{ items: Listing[]; counts: ListingCounts }>(
      `/provider/listings?status=${status}${search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""}`,
    ),
  get: (id: number) => api<Listing>(`/listings/${id}`),
  create: (input: ListingInput) => api<Listing>("/listings", { method: "POST", body: input }),
  update: (id: number, input: ListingInput) => api<Listing>(`/listings/${id}`, { method: "PATCH", body: input }),
  publish: (id: number) => api<Listing>(`/listings/${id}/publish`, { method: "POST" }),
  remove: (id: number) => api<{ previousStatus: ListingStatus }>(`/listings/${id}`, { method: "DELETE" }),
  restore: (id: number, status: ListingStatus) =>
    api<Listing>(`/listings/${id}/restore`, { method: "POST", body: { status } }),
  addImage: (id: number, file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return api<Listing>(`/listings/${id}/images`, { method: "POST", form });
  },
  deleteImage: (id: number, imageNo: number) => api<Listing>(`/listings/${id}/images/${imageNo}`, { method: "DELETE" }),
  availability: (id: number) => api<Availability>(`/listings/${id}/availability`),
  saveBlocked: (id: number, blocked: DateRange[]) =>
    api<Availability>(`/listings/${id}/availability`, { method: "PUT", body: { blocked } }),
};
