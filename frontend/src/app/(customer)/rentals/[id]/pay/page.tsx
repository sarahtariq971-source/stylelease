// #187 to #198 Pay rent and deposit (customers only, F11, test gateway D1).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { CheckoutPage } from "@/features/bookings/pay/CheckoutPage";

export const metadata = { title: "Payment · StyleLease" };

async function Checkout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CheckoutPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/rentals/[id]/pay">) {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <Checkout params={params} />
      </RequireAuth>
    </Suspense>
  );
}
