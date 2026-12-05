// #1 to #16 Log in.
import { Suspense } from "react";
import { LoginPage } from "@/features/accounts/login/LoginPage";

export const metadata = { title: "Log in · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
