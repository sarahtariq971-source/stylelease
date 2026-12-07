// #125 to #131 Outfit detail (F9), open to guests and signed-in users. The id is read inside
// Suspense so the page can be prerendered around it (cacheComponents).
import { Suspense } from "react";
import { OutfitPage } from "@/features/browse/outfit/OutfitPage";

export const metadata = { title: "Outfit · StyleLease" };

async function Outfit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OutfitPage key={id} id={Number(id) || 0} />;
}

export default function Page({ params }: PageProps<"/outfits/[id]">) {
  return (
    <Suspense>
      <Outfit params={params} />
    </Suspense>
  );
}
