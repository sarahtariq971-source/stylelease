// #359 to #366 Dispute review (administrators only, figure 5.5.10).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { DisputeDetailPage } from "@/features/admin/disputes/DisputeDetailPage";

export const metadata = { title: "Dispute · StyleLease" };

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DisputeDetailPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/admin/disputes/[id]">) {
  return (
    <Suspense>
      <RequireAuth roles={["ADMINISTRATOR"]}>
        <AdminShell>
          <Detail params={params} />
        </AdminShell>
      </RequireAuth>
    </Suspense>
  );
}
