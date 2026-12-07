"use client";
// Opens the listing named in ?listing=, fresh on each visit (bfcacheId, see NewListingPage) so it
// always shows the saved state.
import { useRouter, useSearchParams } from "next/navigation";
import { ListingWizard } from "./ListingWizard";

export function EditListingPage() {
  const id = useSearchParams().get("listing") ?? "";
  const { bfcacheId } = useRouter();
  const listingId = Number(id);
  return <ListingWizard key={`${id}-${bfcacheId}`} listingId={Number.isInteger(listingId) && listingId > 0 ? listingId : -1} />;
}
