// #285 Preview: how customers will see the listing, built from what was saved.
import type { Listing } from "@/lib/api/listings";
import { pkr } from "@/lib/format";
import { HANDOVER_LABELS } from "@/lib/options";
import { ListingPhoto } from "../ListingPhoto";
import { listingTitle } from "../status";

export function PreviewCard({ listing }: { listing: Listing }) {
  const handover = listing.handoverOptions.map((h) => HANDOVER_LABELS[h]).join(", ");
  const tags = [listing.category, listing.color, ...listing.occasions].filter(Boolean) as string[];
  return (
    <section className="card card-pr" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 24 }}>
      <ListingPhoto url={listing.images[0]?.url} shape="w">
        {!listing.images.length && "Cover photo"}
      </ListingPhoto>
      <div className="col" style={{ gap: 10 }}>
        <span className="kick">How customers will see it</span>
        <h2 className="h2">{listingTitle(listing)}</h2>
        <div className="row" style={{ gap: 6 }}>
          {tags.map((t) => (
            <span key={t} className="bdg b-go">
              {t}
            </span>
          ))}
        </div>
        <dl className="kv">
          <dt>Size</dt>
          <dd>{listing.size ?? "—"}</dd>
          <dt>3 days</dt>
          <dd>{listing.rentalPrice != null ? pkr(listing.rentalPrice) : "—"}</dd>
          <dt>Deposit</dt>
          <dd>{listing.securityDeposit != null ? pkr(listing.securityDeposit) : "—"}</dd>
          <dt>Handover</dt>
          <dd>{handover ? handover[0] + handover.slice(1).toLowerCase() : "—"}</dd>
          {listing.handoverOptions.includes("DELIVERY") && listing.deliveryFee != null && (
            <>
              <dt>Delivery fee</dt>
              <dd>{listing.deliveryFee === 0 ? "Free" : pkr(listing.deliveryFee)}</dd>
            </>
          )}
        </dl>
      </div>
    </section>
  );
}
