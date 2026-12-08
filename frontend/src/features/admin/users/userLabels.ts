// How a user's role, status and dates read on the Users and roles board (#325, #326).
import type { AccountStatus, AdminUserRow } from "@/lib/api/adminUsers";

export function roleBadge(u: Pick<AdminUserRow, "role" | "providerType">) {
  if (u.role === "CUSTOMER") return { label: "Customer", cls: "b-new" };
  if (u.role === "ADMINISTRATOR") return { label: "Administrator", cls: "b-in" };
  return { label: `Provider · ${u.providerType === "BOUTIQUE" ? "boutique" : "individual"}`, cls: "b-go" };
}

export const STATUS_BADGE: Record<AccountStatus, { label: string; cls: string }> = {
  ACTIVE: { label: "Active", cls: "b-ok" },
  SUSPENDED: { label: "Suspended", cls: "b-er" },
  PENDING_VERIFICATION: { label: "Not verified", cls: "b-wa" },
};

// Registered times are stored in UTC.
export const joined = (registered: string) =>
  new Date(`${registered}Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// "0321 •••• 456" (#326): enough to recognise a number without showing all of it.
export const maskedPhone = (phone: string) => `${phone.slice(0, 4)} •••• ${phone.slice(-3)}`;

export const displayName = (u: Pick<AdminUserRow, "name" | "boutiqueName">) => u.boutiqueName || u.name;
