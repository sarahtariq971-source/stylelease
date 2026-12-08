// Admin Reviews (administrators only, proposal Module 9 "Manage ratings and reviews", DECISIONS 8 Dec 2026).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { ReviewsPage } from "@/features/admin/reviews/ReviewsPage";

export const metadata = { title: "Reviews · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="reviews">
          <ReviewsPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
