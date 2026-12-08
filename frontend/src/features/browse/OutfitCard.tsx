// Outfit card (.card.pc) of the Home, Browse and Product boards: cover photo, name, provider, price
// for 3 days (D5) and the outfit's rating once it has reviews (F16). Match % and distance are 8th semester.
import Link from "next/link";
import type { OutfitCard as Card } from "@/lib/api/outfits";
import { pkr } from "@/lib/format";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

export function OutfitCard({ outfit, showProvider = true }: { outfit: Card; showProvider?: boolean }) {
  return (
    <Link href={`/outfits/${outfit.listingId}`} className="card pc" style={{ textDecoration: "none" }}>
      <ListingPhoto url={outfit.coverUrl ?? undefined} />
      <div className="inf">
        <div className="nm">{outfit.name}</div>
        {showProvider && <div className="xs mut">{outfit.providerName}</div>}
        {outfit.rating.average !== null && (
          <div className="xs" aria-label={`Rated ${outfit.rating.average} out of 5`}><span style={{ color: "var(--gold)" }}>★</span> {outfit.rating.average.toFixed(1)} <span className="mut">({outfit.rating.count})</span></div>
        )}
        <div className="price">
          {pkr(outfit.rentalPrice)} <small>/ 3 days</small>
        </div>
      </div>
    </Link>
  );
}

// #99, #104 loading: empty photo frames with grey lines where the text will be.
export function OutfitCardSkeleton() {
  return (
    <div className="card pc" aria-hidden>
      <div className="ph" />
      <div className="inf col" style={{ gap: 8 }}>
        <div className="sk" style={{ width: "70%" }} />
        <div className="sk" style={{ width: "40%" }} />
      </div>
    </div>
  );
}
