// /api/outfits calls: browsing and outfit detail for customers and guests (F9, FR-024, UC-03).
import type { HandoverOption } from "./auth";
import { api } from "./client";
import type { DateRange } from "./listings";

// FR-055: average of the reviews; null while there are none ("New").
export type Rating = { average: number | null; count: number };
export type Review = { reviewId: number; rating: number; comment: string; date: string; reviewer: string; days: number; outfit: string | null; listingId: number; photoUrl: string | null };
export type OutfitCard = { listingId: number; name: string; rentalPrice: number; providerName: string; coverUrl: string | null; rating: Rating };
export type OutfitPage = { items: OutfitCard[]; total: number; page: number; pages: number };

export type OutfitDetail = {
  listingId: number;
  name: string;
  description: string;
  category: string;
  size: string;
  color: string;
  occasions: string[];
  rentalPrice: number;
  securityDeposit: number;
  handoverOptions: HandoverOption[];
  deliveryFee: number | null;
  images: { imageNo: number; url: string }[];
  provider: {
    userId: number;
    name: string;
    providerType: "INDIVIDUAL" | "BOUTIQUE" | null;
    city: string | null;
    photoUrl: string | null;
    completedRentals: number;
    rating: Rating;
  };
  unavailable: DateRange[];
  rating: Rating;
  // #448: only an Active outfit can be reported (figure 5.6).
  reportable: boolean;
};

export type ProviderProfile = {
  provider: OutfitDetail["provider"];
  about: string | null;
  handoverOptions: HandoverOption[];
  outfits: OutfitCard[];
  reviews: Review[];
};

export type BrowseQuery = { search?: string; occasion?: string; page?: number };

export const outfitsApi = {
  browse: ({ search, occasion, page }: BrowseQuery) => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (occasion) q.set("occasion", occasion);
    if (page && page > 1) q.set("page", String(page));
    return api<OutfitPage>(`/outfits${q.size ? `?${q}` : ""}`);
  },
  popular: () => api<OutfitCard[]>("/outfits/popular"),
  get: (id: number) => api<OutfitDetail>(`/outfits/${id}`),
  similar: (id: number) => api<OutfitCard[]>(`/outfits/${id}/similar`),
  reviews: (id: number) => api<Review[]>(`/outfits/${id}/reviews`),
  provider: (id: number) => api<ProviderProfile>(`/providers/${id}`),
};
