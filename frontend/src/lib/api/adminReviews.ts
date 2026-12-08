// /api/admin/reviews calls (proposal Module 9 "Manage ratings and reviews"): administrators only.
import { api } from "./client";

export type AdminReviewRow = {
  reviewId: number;
  bookingId: number;
  outfit: string | null;
  providerName: string;
  customerName: string;
  rating: number;
  comment: string;
  photoUrl: string | null;
  reviewDate: string;
};
export type AdminReviewPage = { items: AdminReviewRow[]; total: number; page: number; pages: number };

export const adminReviewsApi = {
  list: (rating: number | "", page: number) =>
    api<AdminReviewPage>(`/admin/reviews?page=${page}${rating ? `&rating=${rating}` : ""}`),
  remove: (id: number, reason: string) => api<void>(`/admin/reviews/${id}/remove`, { method: "POST", body: { reason } }),
};
