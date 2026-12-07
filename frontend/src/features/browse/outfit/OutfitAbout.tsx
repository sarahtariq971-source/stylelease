// "About this outfit" (#125): description, the details table and Reviews. Reviews are written from
// F16 on, so every outfit shows the no-reviews state of #130 until then. "Detected by AI" is 8th semester.
import type { OutfitDetail } from "@/lib/api/outfits";
import { listingCode } from "@/lib/format";

export function OutfitAbout({ outfit }: { outfit: OutfitDetail }) {
  return (
    <div className="col" style={{ gridColumn: "span 2", gap: 20 }}>
      <div>
        <h2 className="h3">About this outfit</h2>
        <p className="mut" style={{ marginTop: 8, whiteSpace: "pre-line" }}>{outfit.description}</p>
      </div>
      <dl className="kv box">
        <dt>Category</dt><dd>{outfit.category}</dd>
        <dt>Occasion</dt><dd>{outfit.occasions.join(", ")}</dd>
        <dt>Colour</dt><dd>{outfit.color}</dd>
        <dt>Size</dt><dd>{outfit.size}</dd>
        <dt>Listing ID</dt><dd>{listingCode(outfit.listingId)}</dd>
      </dl>
      <div>
        <h2 className="h3">Reviews</h2>
        <p className="box sm mut ctr" style={{ marginTop: 12 }}>No reviews yet. Reviews appear after completed rentals.</p>
      </div>
    </div>
  );
}
