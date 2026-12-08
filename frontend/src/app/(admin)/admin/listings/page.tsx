// #335 to #344 Listing moderation (administrators only, F20, FR-063, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { ListingsPage } from "@/features/admin/listings/ListingsPage";

export const metadata = { title: "Listings · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="listings">
          <ListingsPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
