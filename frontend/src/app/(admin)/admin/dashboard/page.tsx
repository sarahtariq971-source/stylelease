// #319 to #324 Platform overview (administrators only, F18, FR-061, FR-062, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { DashboardPage } from "@/features/admin/dashboard/DashboardPage";

export const metadata = { title: "Dashboard · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="dashboard">
          <DashboardPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
