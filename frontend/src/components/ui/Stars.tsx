// Star rating as the Product and ProviderPublic boards show it: five stars filled to the rating, the
// number and the count, or "New" while there are no reviews (FR-055). Words go with the stars.
import type { Rating } from "@/lib/api/outfits";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span aria-hidden style={{ color: "var(--gold)", letterSpacing: 2, fontSize: size }}>
      {"★".repeat(full)}<span style={{ color: "var(--bds)" }}>{"★".repeat(5 - full)}</span>
    </span>
  );
}

export function RatingText({ rating, size }: { rating: Rating; size?: number }) {
  if (!rating.average) return <span className="mut">New · no reviews yet</span>;
  return (
    <span className="row" style={{ gap: 6, display: "inline-flex" }} aria-label={`Rated ${rating.average} out of 5 from ${rating.count} reviews`}>
      <Stars value={rating.average} size={size} />
      <b>{rating.average.toFixed(1)}</b>
      <span className="mut">({rating.count})</span>
    </span>
  );
}
