// /api/admin/listings and /api/listings/{id}/reports calls (F20, FR-063, D13).
import { api } from "./client";
import type { ListingStatus } from "./listings";

export const REPORT_REASONS = ["Photos are misleading", "Wrong size or details", "Inappropriate content", "Duplicate or fake listing"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export type ListingTab = "reported" | "all" | "removed";

export type AdminListingRow = {
  listingId: number;
  name: string | null;
  coverUrl: string | null;
  providerName: string;
  category: string | null;
  status: ListingStatus;
  rentalPrice: number | null;
  bookings: number;
  reportCount: number;
  latestReason: string | null;
};
export type AdminListingPage = { items: AdminListingRow[]; total: number; page: number; pages: number };
export type ListingCounts = { reported: number; all: number; removed: number };
export type AdminListingDetail = AdminListingRow & {
  listedDate: string | null;
  completedRentals: number;
  rating: { average: number | null; count: number };
  photos: string[];
  reports: { reason: string; reportDate: string }[];
  futureBookings: number;
};

function query(tab: ListingTab, q: string, status: ListingStatus | "", page: number) {
  const params = new URLSearchParams({ tab, page: String(page) });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  return params.toString();
}

const decide = (id: number, action: "dismiss" | "ask-fix" | "remove", note: string) =>
  api<AdminListingDetail>(`/admin/listings/${id}/${action}`, { method: "POST", body: { note: note.trim() || null } });

export const adminListingsApi = {
  list: (tab: ListingTab, q: string, status: ListingStatus | "", page: number) =>
    api<AdminListingPage>(`/admin/listings?${query(tab, q, status, page)}`),
  counts: () => api<ListingCounts>("/admin/listings/counts"),
  get: (id: number) => api<AdminListingDetail>(`/admin/listings/${id}`),
  dismiss: (id: number, note: string) => decide(id, "dismiss", note),
  askFix: (id: number, note: string) => decide(id, "ask-fix", note),
  remove: (id: number, note: string) => decide(id, "remove", note),
  report: (listingId: number, reason: ReportReason) =>
    api<void>(`/listings/${listingId}/reports`, { method: "POST", body: { reason } }),
};
