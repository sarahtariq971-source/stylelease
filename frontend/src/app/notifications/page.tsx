// #229 to #240 Notification centre for every signed-in role (FR-056, FR-057), inside each role's layout.
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { NotificationsShell } from "@/features/notifications/NotificationsShell";

export const metadata = { title: "Notifications · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth>
        <NotificationsShell />
      </RequireAuth>
    </Suspense>
  );
}
