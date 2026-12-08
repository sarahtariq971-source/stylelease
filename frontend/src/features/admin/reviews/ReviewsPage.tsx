"use client";
// Admin "Reviews" (proposal Module 9 "Manage ratings and reviews"; no board, so it follows the
// Listings board's table, DECISIONS 8 Dec 2026): every review newest first, a star filter, and
// "Remove review" with a reason that is sent to the customer.
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminReviewsApi, type AdminReviewPage, type AdminReviewRow } from "@/lib/api/adminReviews";
import { bookingCode } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { Stars } from "@/components/ui/Stars";
import { useToast } from "@/components/ui/Toast";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { RemoveReviewDialog } from "./RemoveReviewDialog";

const day = (utc: string) => new Date(`${utc}Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function ReviewsPage() {
  const toast = useToast();
  const [rating, setRating] = useState<number | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminReviewPage | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState<AdminReviewRow | null>(null);

  const load = useCallback(() => adminReviewsApi.list(rating, page).then((d) => (setData(d), setError("")), (err) => {
    if (!(err instanceof ApiError)) throw err;
    setError(err.message);
  }), [rating, page]);
  useEffect(() => void load(), [load]);

  async function remove(r: AdminReviewRow, reason: string) {
    setRemoving(null);
    try {
      await adminReviewsApi.remove(r.reviewId, reason);
      toast.show({ kind: "ok", title: "Review removed", text: "The customer was notified. Ratings are updated." });
      load();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Action failed", text: err.message });
    }
  }

  const empty = data !== null && data.items.length === 0;
  const from = data ? (data.page - 1) * 10 + 1 : 0;
  return (
    <div className="pad col" style={{ gap: 20 }}>
      <h1 className="h1">Reviews</h1>
      <div className="row">
        <select className="in" style={{ width: "auto", minHeight: 44 }} aria-label="Filter by rating" value={rating}
          onChange={(e) => (setRating(e.target.value ? Number(e.target.value) : ""), setPage(1))}>
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? "" : "s"}</option>)}
        </select>
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
      {empty && <div className="box empty"><h2 className="h3">No reviews here</h2><p className="mut">Reviews customers write after a rental show up here.</p></div>}
      {data && !empty && (
        <>
          <div className="tw">
            <table className="tbl">
              <thead><tr><th>Review</th><th>Outfit</th><th>Customer → Provider</th><th>Rating</th><th>Date</th><th aria-label="Remove" /></tr></thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r.reviewId}>
                    <td style={{ maxWidth: 360 }}>
                      <div className="row" style={{ flexWrap: "nowrap", gap: 10, alignItems: "flex-start" }}>
                        {r.photoUrl && <ListingPhoto url={r.photoUrl} style={{ width: 40, flex: "none", padding: 0, outlineOffset: -3 }} />}
                        <span className="sm">{r.comment}</span>
                      </div>
                    </td>
                    <td>{r.outfit ?? "Untitled outfit"}<div className="xs mut">{bookingCode(r.bookingId)}</div></td>
                    <td className="xs">{r.customerName} → {r.providerName}</td>
                    <td style={{ whiteSpace: "nowrap" }}><span aria-label={`${r.rating} out of 5`}><Stars value={r.rating} /> <b className="sm">{r.rating}</b></span></td>
                    <td className="xs">{day(r.reviewDate)}</td>
                    <td><button type="button" className="btn btn-l xs" style={{ color: "var(--er)" }} onClick={() => setRemoving(r)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row sp xs mut">
            <span>Showing {from}–{from + data.items.length - 1} of {data.total.toLocaleString("en-US")}</span>
            {data.pages > 1 && (
              <div className="row" style={{ gap: 6 }}>
                {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} type="button" className={`chip${p === data.page ? " on" : ""}`} onClick={() => setPage(p)}>{p}</button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
      {removing && <RemoveReviewDialog review={removing} onCancel={() => setRemoving(null)} onRemove={(reason) => remove(removing, reason)} />}
    </div>
  );
}
