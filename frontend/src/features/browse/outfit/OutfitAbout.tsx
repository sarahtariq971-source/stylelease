"use client";
// "About this outfit" (#125): description, the details table and Reviews (#129, #130, F16) with the
// outfit's average rating. "Detected by AI" is 8th semester.
import { useEffect, useState } from "react";
import { outfitsApi, type OutfitDetail, type Review } from "@/lib/api/outfits";
import { listingCode } from "@/lib/format";
import { RatingText } from "@/components/ui/Stars";
import { ReviewList } from "@/features/reviews/ReviewList";

export function OutfitAbout({ outfit }: { outfit: OutfitDetail }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  useEffect(() => {
    outfitsApi.reviews(outfit.listingId).then(setReviews, () => setReviews([]));
  }, [outfit.listingId]);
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
      <div className="col" style={{ gap: 12 }}>
        <div className="row sp">
          <h2 className="h3">Reviews</h2>
          {outfit.rating.count > 0 && <span className="sm"><RatingText rating={outfit.rating} /></span>}
        </div>
        {reviews === null ? <div className="sk" style={{ width: "60%" }} /> : <ReviewList reviews={reviews} />}
      </div>
    </div>
  );
}
