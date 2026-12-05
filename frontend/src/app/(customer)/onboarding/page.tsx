// #49 to #58 Customer onboarding.
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { OnboardingPage } from "@/features/accounts/onboarding/OnboardingPage";

export const metadata = { title: "Welcome · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <OnboardingPage />
      </RequireAuth>
    </Suspense>
  );
}
