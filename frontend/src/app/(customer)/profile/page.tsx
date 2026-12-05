// #59 to #74 Profile and settings (all roles; the temporary landing page after login).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ProfilePage } from "@/features/accounts/profile/ProfilePage";

export const metadata = { title: "Profile and settings · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth>
        <ProfilePage />
      </RequireAuth>
    </Suspense>
  );
}
