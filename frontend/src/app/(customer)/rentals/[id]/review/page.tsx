// #241 to #252 Write a review (customers only; the server checks the booking is theirs and completed).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { ReviewPage } from "@/features/reviews/ReviewPage";

export const metadata = { title: "Write a review · StyleLease" };

async function Review({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReviewPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/rentals/[id]/review">) {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <Review params={params} />
      </RequireAuth>
    </Suspense>
  );
}
