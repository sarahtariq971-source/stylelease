// #277 to #286 Add a listing (clothing providers only, FR-011, FR-018). ?listing= reopens a draft.
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { NewListingPage } from "@/features/listings/wizard/NewListingPage";

export const metadata = { title: "List an outfit · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CLOTHING_PROVIDER"]}>
        <ProviderShell active="add">
          <NewListingPage />
        </ProviderShell>
      </RequireAuth>
    </Suspense>
  );
}
