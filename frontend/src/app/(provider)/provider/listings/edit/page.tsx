// #287 Edit existing, or continue a draft (clothing providers only, FR-016, FR-018).
// The listing comes from ?listing= rather than a [id] segment: the root layout reads the path for
// the session outside a Suspense boundary, which a dynamic segment cannot prerender.
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { EditListingPage } from "@/features/listings/wizard/EditListingPage";

export const metadata = { title: "Edit listing · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="list">
          <EditListingPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
