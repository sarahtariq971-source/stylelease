// #103 to #108 Browse outfits (F9), open to guests and signed-in users.
import { Suspense } from "react";
import { BrowsePage } from "@/features/browse/browse/BrowsePage";

export const metadata = { title: "Browse outfits · StyleLease" };

export default function Page() {
  return (
    <Suspense>
      <BrowsePage />
    </Suspense>
  );
}
