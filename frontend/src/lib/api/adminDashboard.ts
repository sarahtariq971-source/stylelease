// /api/admin/dashboard (F18, FR-061, FR-062): administrators only.
import { api } from "./client";

export type Period = 7 | 30 | 90;
export type Dashboard = {
  days: Period;
  users: number;
  customers: number;
  providers: number;
  admins: number;
  activeListings: number;
  newListings: number;
  bookings: number;
  completed: number;
  disputed: number;
  flaggedListings: number;
  openDisputes: number;
  weeks: { label: string; count: number }[];
  statusCounts: Record<string, number>;
  queue: { kind: "Flagged" | "Dispute"; text: string; href: string }[];
  activity: { at: string; kind: string; text: string }[];
};

export const adminDashboardApi = { get: (days: Period) => api<Dashboard>(`/admin/dashboard?days=${days}`) };
