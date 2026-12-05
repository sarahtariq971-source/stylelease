// #35 to #38 Reset password from the emailed link.
import { Suspense } from "react";
import { ResetPasswordPage } from "@/features/accounts/password/ResetPasswordPage";

export const metadata = { title: "Set a new password · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <ResetPasswordPage />
    </Suspense>
  );
}
