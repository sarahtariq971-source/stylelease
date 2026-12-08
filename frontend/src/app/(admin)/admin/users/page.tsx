// #325 to #334 Users and roles (administrators only, F19, FR-059, UC-09).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { UsersPage } from "@/features/admin/users/UsersPage";

export const metadata = { title: "Users and roles · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell active="users">
          <UsersPage />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
