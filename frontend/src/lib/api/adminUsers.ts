// /api/admin/users calls (F19, FR-059): administrators only.
import { api } from "./client";
import type { ProviderType, Role } from "./auth";

export type AccountStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";

export type AdminUserRow = {
  userId: number;
  name: string;
  email: string;
  role: Role;
  providerType: ProviderType | null;
  boutiqueName: string | null;
  city: string | null;
  registeredDate: string;
  rentals: number;
  accountStatus: AccountStatus;
};
export type AdminUserPage = { items: AdminUserRow[]; total: number; page: number; pages: number };
export type AdminUserDetail = AdminUserRow & {
  phone: string;
  location: string | null;
  rentalsAsCustomer: number;
  listings: number;
  reportsAgainst: number;
  liveListings: number;
};
export type UserFilters = { q: string; role: Role | ""; status: AccountStatus | "" };

export function filterQuery({ q, role, status }: UserFilters, page?: number) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  if (page) params.set("page", String(page));
  return params.toString();
}

export const adminUsersApi = {
  list: (filters: UserFilters, page: number) => api<AdminUserPage>(`/admin/users?${filterQuery(filters, page)}`),
  get: (id: number) => api<AdminUserDetail>(`/admin/users/${id}`),
  suspend: (id: number, reason: string) => api<AdminUserDetail>(`/admin/users/${id}/suspend`, { method: "POST", body: { reason } }),
  reactivate: (id: number) => api<AdminUserDetail>(`/admin/users/${id}/reactivate`, { method: "POST" }),
};
