// /api/admin/bookings calls (F21, FR-061): administrators only.
import { api } from "./client";
import type { HandoverOption } from "./auth";
import type { BookingStatus } from "./listings";

export type BookingFilter = "all" | "pending" | "payment" | "confirmed" | "active" | "overdue" | "disputed";
export type DepositStatus = "HELD" | "REFUNDED" | "PARTLY_REFUNDED";

export type AdminBookingRow = {
  bookingId: number;
  outfit: string | null;
  customerName: string;
  providerName: string;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  overdueDays: number;
  paid: number | null;
  depositStatus: DepositStatus | null;
};
export type AdminBookingPage = { items: AdminBookingRow[]; total: number; page: number; pages: number; counts: Record<BookingFilter, number> };
export type AdminBookingDetail = AdminBookingRow & {
  customerFullName: string;
  handoverOption: HandoverOption;
  rentalAmount: number | null;
  depositAmount: number | null;
  paymentDate: string | null;
  history: { label: string; at: string }[];
  cancellable: boolean;
};

export const adminBookingsApi = {
  list: (filter: BookingFilter, page: number) => api<AdminBookingPage>(`/admin/bookings?filter=${filter}&page=${page}`),
  get: (id: number) => api<AdminBookingDetail>(`/admin/bookings/${id}`),
  cancel: (id: number, reason: string) => api<AdminBookingDetail>(`/admin/bookings/${id}/cancel`, { method: "POST", body: { reason } }),
};
