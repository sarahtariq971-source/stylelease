// #345 to #352 Booking monitor (administrators only, F21, FR-061, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { BookingsPage } from "@/features/admin/bookings/BookingsPage";

export const metadata = { title: "Bookings · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="bookings">
          <BookingsPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
