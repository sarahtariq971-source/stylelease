// #353 to #358 Disputes (administrators only, FR-051, FR-064, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { DisputesPage } from "@/features/admin/disputes/DisputesPage";

export const metadata = { title: "Disputes · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell>
          <DisputesPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
