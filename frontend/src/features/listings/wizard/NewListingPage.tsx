"use client";
// Next.js keeps visited pages alive (Activity), so the wizard is keyed on bfcacheId: "Add listing"
// always starts a fresh outfit, while browser back/forward still returns to the work in progress.
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ListingWizard } from "./ListingWizard";

export function NewListingPage() {
  const { bfcacheId } = useRouter();
  return <FreshWizard key={bfcacheId} />;
}

// Reads ?listing= once, so a saved draft reopens after a refresh. Later changes to the address come
// from the wizard itself (after the first save) and must not reload it.
function FreshWizard() {
  const params = useSearchParams();
  const [id] = useState(() => Number(params.get("listing")));
  return <ListingWizard listingId={Number.isInteger(id) && id > 0 ? id : null} />;
}
