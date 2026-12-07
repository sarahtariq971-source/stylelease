// #209 to #228 Rental detail (customers only; the server returns only their own bookings).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { RentalDetailPage } from "@/features/bookings/detail/RentalDetailPage";

export const metadata = { title: "Rental · StyleLease" };

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RentalDetailPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/rentals/[id]">) {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <Detail params={params} />
      </RequireAuth>
    </Suspense>
  );
}
