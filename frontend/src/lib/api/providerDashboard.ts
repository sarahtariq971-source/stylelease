// /api/provider/dashboard (F17, FR-044, FR-048): clothing providers only.
import { api } from "./client";
import type { Booking } from "./bookings";
import type { Rating, Review } from "./outfits";

export type ActionKind = "request" | "handover" | "return";
export type ActionItem = { kind: ActionKind; booking: Booking; waitingHours: number | null };
export type WeekDay = { day: string; out: boolean; returnDue: boolean };

export type ProviderDashboard = {
  isNew: boolean;
  hasPickupAddress: boolean;
  activeListings: number;
  bookedNow: number;
  requestsWaiting: number;
  oldestRequestHours: number | null;
  activeRentals: number;
  returnsDueToday: number;
  rating: Rating;
  actions: ActionItem[];
  week: WeekDay[];
  latestReview: Review | null;
  flagged: { listingId: number; name: string | null }[];
};

export const providerDashboardApi = {
  get: () => api<ProviderDashboard>("/provider/dashboard"),
};
