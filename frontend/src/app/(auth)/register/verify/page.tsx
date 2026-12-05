// #24 / #32 Verify email with a six-digit code (D3).
import { Suspense } from "react";
import { VerifyEmailPage } from "@/features/accounts/register/VerifyEmailPage";

export const metadata = { title: "Verify your email · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <VerifyEmailPage />
    </Suspense>
  );
}
