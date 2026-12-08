// /api/bookings and /api/provider/requests: rental requests and answers (FR-041 to FR-044, UC-07).
import type { HandoverOption } from "./auth";
import { api, apiFile } from "./client";
import type { BookingStatus } from "./listings";
import type { Review } from "./outfits";

export type Booking = {
  bookingId: number;
  status: BookingStatus;
  listing: { listingId: number; name: string | null; size: string | null; coverUrl: string | null; providerId: number; providerName: string; providerCity: string | null };
  customer: { userId: number; shortName: string; city: string | null; completedRentals: number };
  startDate: string;
  endDate: string;
  days: number;
  handoverOption: HandoverOption;
  amounts: { rent: number; deliveryFee: number; deposit: number; total: number };
  customerNote: string | null;
  rejectReason: string | null;
  cancelReason: string | null;
  deliveryAddress: string | null;
  pickupAddress: string | null;
  contactPhone: string | null;
  payment: Payment | null;
  photos: { photoNo: number; type: PhotoType; uploadDate: string }[];
  damage: Damage | null;
  review: Review | null;
};

export type PhotoType = "BEFORE" | "AFTER";
export type PaymentMethod = "CARD" | "WALLET";
export type Payment = { method: PaymentMethod; date: string; rentalAmount: number; depositAmount: number; depositStatus: "HELD" | "REFUNDED" | "PARTLY_REFUNDED" };
export type Damage = {
  damageId: number;
  reportedByProvider: boolean;
  description: string;
  claimAmount: number;
  response: string | null;
  status: "REPORTED" | "RESOLVED";
  resolution: string | null;
  providerAmount: number | null;
};
export type Charge = { method: PaymentMethod; number: string; expiry?: string; cvc?: string };

export type RentalDays = 3 | 5 | 7;
export type BookingRequest = { listingId: number; startDate: string; days: RentalDays; handoverOption: HandoverOption; customerNote: string };
export type ProviderTab = "new" | "handover" | "out" | "returns";
export type CustomerTab = "active" | "requests" | "history" | "cancelled";
export type BookingList<T extends string> = { items: Booking[]; counts: Record<T, number> };

const post = (path: string, body: unknown = {}) => api<Booking>(path, { method: "POST", body });

export const bookingsApi = {
  request: (data: BookingRequest) => post("/bookings", data),
  get: (id: number) => api<Booking>(`/bookings/${id}`),
  mine: (tab: CustomerTab) => api<BookingList<CustomerTab>>(`/bookings?tab=${tab}`),
  cancel: (id: number, reason: string) => post(`/bookings/${id}/cancel`, { reason }),
  requests: (tab: ProviderTab) => api<BookingList<ProviderTab>>(`/provider/requests?tab=${tab}`),
  accept: (id: number) => post(`/bookings/${id}/accept`),
  reject: (id: number, reason: string) => post(`/bookings/${id}/reject`, { reason }),
  startPayment: (id: number) => post(`/bookings/${id}/payment/start`),
  charge: (id: number, data: Charge) =>
    api<{ receipt: string }>(`/bookings/${id}/payment/charge`, { method: "POST", body: data }),
  confirmPayment: (id: number, receipt: string) => post(`/bookings/${id}/payment/confirm`, { receipt }),
  addPhoto: (id: number, type: PhotoType, file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return api<Booking>(`/bookings/${id}/photos?type=${type}`, { method: "POST", form });
  },
  photo: (id: number, no: number) => apiFile(`/bookings/${id}/photos/${no}`),
  handOver: (id: number) => post(`/bookings/${id}/handover`),
  markReturned: (id: number) => post(`/bookings/${id}/return`),
  releaseDeposit: (id: number) => post(`/bookings/${id}/release-deposit`),
  reportDamage: (id: number, description: string, claimAmount: number) => post(`/bookings/${id}/damage`, { description, claimAmount }),
  respond: (id: number, response: string) => post(`/bookings/${id}/damage/response`, { response }),
  review: (id: number, rating: number, comment: string, photo: File | null) => {
    const form = new FormData();
    form.append("rating", String(rating));
    form.append("comment", comment);
    if (photo) form.append("photo", photo);
    return api<Booking>(`/bookings/${id}/review`, { method: "POST", form });
  },
};
