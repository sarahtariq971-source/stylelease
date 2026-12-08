// #261 to #266 Provider dashboard (clothing providers only, F17, FR-044, FR-048).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { TopNav } from "@/components/layout/TopNav";
import { ProviderDashboardPage } from "@/features/bookings/dashboard/ProviderDashboardPage";

export const metadata = { title: "Dashboard · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="dash" mobileNav={<TopNav />}>
          <ProviderDashboardPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
