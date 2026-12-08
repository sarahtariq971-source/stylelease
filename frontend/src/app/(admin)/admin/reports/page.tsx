// #367 to #378 Reports (administrators only, F22, FR-062, FR-065, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { ReportsPage } from "@/features/admin/reports/ReportsPage";

export const metadata = { title: "Reports · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="reports">
          <ReportsPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
