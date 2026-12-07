// /api/admin/disputes calls (FR-051, FR-064, UC-09): administrators only.
import { api } from "./client";
import type { Booking } from "./bookings";
import type { BookingStatus } from "./listings";

export type DisputeRow = {
  damageId: number;
  bookingId: number;
  bookingStatus: BookingStatus;
  status: "REPORTED" | "RESOLVED";
  outfit: string | null;
  coverUrl: string | null;
  description: string;
  customerName: string;
  providerName: string;
  reportedByProvider: boolean;
  claimAmount: number;
  deposit: number;
  providerAmount: number | null;
};
export type Dispute = DisputeRow & { booking: Booking };

export const disputesApi = {
  list: (resolved: boolean) => api<DisputeRow[]>(`/admin/disputes?resolved=${resolved}`),
  get: (id: number) => api<Dispute>(`/admin/disputes/${id}`),
  resolve: (id: number, providerAmount: number, resolution: string) =>
    api<Dispute>(`/admin/disputes/${id}/resolve`, { method: "POST", body: { providerAmount, resolution } }),
};
