// /api/outfits calls: browsing and outfit detail for customers and guests (F9, FR-024, UC-03).
import type { HandoverOption } from "./auth";
import { api } from "./client";
import type { DateRange } from "./listings";

export type OutfitCard = { listingId: number; name: string; rentalPrice: number; providerName: string; coverUrl: string | null };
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
  };
  unavailable: DateRange[];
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
};
