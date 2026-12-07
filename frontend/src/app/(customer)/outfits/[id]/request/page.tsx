// #177 to #186 Request a rental (F10): customers only (UC-07). The id is read inside Suspense so
// the page can be prerendered around it (cacheComponents).
import { Suspense } from "react";
import { RequireAuth } from "@/lib/auth/RequireAuth";
import { RequestPage } from "@/features/bookings/request/RequestPage";

export const metadata = { title: "Request an outfit · StyleLease" };

async function Request({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/outfits/[id]/request">) {
  return (
    <Suspense>
      <RequireAuth roles={["CUSTOMER"]}>
        <Request params={params} />
      </RequireAuth>
    </Suspense>
  );
}
