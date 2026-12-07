// #97 to #102 Customer home (F9): where a customer lands after login (DECISIONS 6 Dec 2026).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { HomePage } from "@/features/browse/home/HomePage";

export const metadata = { title: "Home · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <HomePage />
      </RequireAuth>
    </Suspense>
  );
}
