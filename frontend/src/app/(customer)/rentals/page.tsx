// #199 to #208 My rentals (customers only, FR-048, FR-058).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { MyRentalsPage } from "@/features/bookings/rentals/MyRentalsPage";

export const metadata = { title: "My rentals · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <MyRentalsPage />
      </RequireAuth>
    </Suspense>
  );
}
