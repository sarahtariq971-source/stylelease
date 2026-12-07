// #299 to #306 Availability calendar (clothing providers only, FR-015, FR-018).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { AvailabilityPage } from "@/features/listings/availability/AvailabilityPage";

export const metadata = { title: "Availability · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="avail">
          <AvailabilityPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
