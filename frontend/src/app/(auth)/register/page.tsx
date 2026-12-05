// #17 to #32 Register with role selection.
import { Suspense } from "react";
import { RegisterPage } from "@/features/accounts/register/RegisterPage";

export const metadata = { title: "Create an account · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RegisterPage />
    </Suspense>
  );
}
