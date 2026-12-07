// #307 to #318 Requests and rentals (clothing providers only, FR-044, UC-07 step 5).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { TopNav } from "@/components/layout/TopNav";
import { RequestsPage } from "@/features/bookings/provider/RequestsPage";

export const metadata = { title: "Requests and rentals · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="req" mobileNav={<TopNav />}>
          <RequestsPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
