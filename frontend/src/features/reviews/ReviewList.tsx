// Reviews (#129 outfit page, #254 provider profile): reviewer's first name and last initial, stars,
// rental length and month, the review and its photo; #130 when there are none.
import type { Review } from "@/lib/api/outfits";
import { Stars } from "@/components/ui/Stars";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

export function ReviewList({ reviews, showOutfit }: { reviews: Review[]; showOutfit?: boolean }) {
  if (!reviews.length) return <p className="box sm mut ctr">No reviews yet. Reviews appear after completed rentals.</p>;
  return (
    <div className="col" style={{ gap: 0 }}>
      {reviews.map((r) => (
        <article key={r.reviewId} className="rv">
          <div className="row sp">
            <b className="sm">{r.reviewer}</b>
            <span className="xs mut">
              {showOutfit && r.outfit ? `${r.outfit} · ` : ""}Rented {r.days} days · {new Date(`${r.date}Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
            </span>
          </div>
          <span aria-label={`${r.rating} out of 5`}><Stars value={r.rating} /></span>
          <p className="sm" style={{ margin: "6px 0 0" }}>{r.comment}</p>
          {r.photoUrl && <ListingPhoto url={r.photoUrl} style={{ width: 96, marginTop: 10 }} />}
        </article>
      ))}
    </div>
  );
}
