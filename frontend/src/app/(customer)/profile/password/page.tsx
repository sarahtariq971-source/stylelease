// #39, #40 Change password while logged in.
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ChangePasswordPage } from "@/features/accounts/password/ChangePasswordPage";

export const metadata = { title: "Change password · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth>
        <ChangePasswordPage />
      </RequireAuth>
    </Suspense>
  );
}
