// #253 to #260 Provider profile, open to guests and signed-in users (FR-055).
import { Suspense } from "react";
import { ProviderProfilePage } from "@/features/reviews/ProviderProfilePage";

export const metadata = { title: "Provider · StyleLease" };

async function Provider({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProviderProfilePage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/providers/[id]">) {
  return (
    <Suspense>
      <Provider params={params} />
    </Suspense>
  );
}
