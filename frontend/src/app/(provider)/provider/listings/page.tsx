// #267 to #276 My listings (clothing providers only, FR-018).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { MyListingsPage } from "@/features/listings/my-listings/MyListingsPage";

export const metadata = { title: "My listings · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="list">
          <MyListingsPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
