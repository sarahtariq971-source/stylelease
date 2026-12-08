"use client";
// #241 to #252 Write a review (FR-052 to FR-054, UC-08 steps 3 to 6, figure 5.5.9): one rating, a
// written review of at least 20 characters and one optional photo (D15); validation #242, photo
// error #244, posted #245, not completed yet #246 (figure 5.5.9 <<Rental Not Completed>>).
import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking } from "@/lib/api/bookings";
import { useAuth } from "@/lib/auth/useAuth";
import { daysLabel } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { StateBox } from "@/features/browse/StateBox";
import { ReviewForm, type ReviewValues } from "./ReviewForm";

const MIN = 20;

export function ReviewPage({ id }: { id: number }) {
  const { user } = useAuth();
  const toast = useToast();
  const [b, setB] = useState<Booking | null | "gone">(null);
  const [values, setValues] = useState<ReviewValues>({ rating: 0, comment: "", photo: null });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [posted, setPosted] = useState(false);

  useEffect(() => {
    bookingsApi.get(id).then(setB, () => setB("gone"));
  }, [id]);

  async function post() {
    setTried(true);
    if (!b || b === "gone" || !values.rating || values.comment.trim().length < MIN) return;
    setBusy(true);
    setError("");
    try {
      setB(await bookingsApi.review(b.bookingId, values.rating, values.comment.trim(), values.photo));
      setPosted(true);
      toast.show({ kind: "ok", title: "Review posted", text: "Thank you for your feedback." });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
      if (err.code === "RENTAL_NOT_COMPLETED") toast.show({ kind: "er", title: "Can’t review yet", text: "Available after the rental completes." });
    } finally {
      setBusy(false);
    }
  }

  const back = <Link href="/rentals?tab=history" className="btn btn-l" style={{ alignSelf: "flex-start" }}>← Rental history</Link>;
  const page = (body: React.ReactNode) => (
    <div className="scr" style={{ minHeight: "100vh" }}><SiteHeader /><div className="wrap sec-s col" style={{ gap: 22, maxWidth: 900, marginLeft: 0 }}>{back}{body}</div></div>
  );
  if (b === null) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  if (b === "gone") return page(<StateBox title="Rental not found" text="It may belong to another account."><Link href="/rentals" className="btn btn-p">My rentals</Link></StateBox>);
  if (posted || b.review)
    return page(
      <div className="card card-pr ctr" style={{ padding: "36px 24px" }}>
        <span className="kick">Review posted</span>
        <h1 className="h2" style={{ marginTop: 8 }}>Thank you, {user?.name.split(" ")[0]}</h1>
        <div className="orn"><i /></div>
        <p className="sm mut" style={{ margin: "14px auto 0", maxWidth: 440 }}>Your review is now on the outfit page and {b.listing.providerName}’s storefront.</p>
        <div className="row" style={{ justifyContent: "center", marginTop: 20 }}>
          <Link href={`/outfits/${b.listing.listingId}`} className="btn btn-p">See it on the outfit</Link>
          <Link href="/rentals?tab=history" className="btn btn-l">Back to history</Link>
        </div>
      </div>,
    );
  if (b.status !== "COMPLETED")
    return page(
      <StateBox title="You can review after the rental is completed" text={`${b.listing.name} is not completed yet. Reviews open once the provider confirms the return.`}>
        <Link href={`/rentals/${b.bookingId}`} className="btn btn-p">View rental</Link>
      </StateBox>,
    );

  return page(
    <>
      <div className="row" style={{ flexWrap: "nowrap", gap: 16 }}>
        <ListingPhoto url={b.listing.coverUrl ?? undefined} style={{ width: 90, flex: "none" }} />
        <div>
          <span className="bdg b-ok">Completed · {daysLabel(b.startDate, b.endDate)}</span>
          <h1 className="h2" style={{ marginTop: 8 }}>Review {b.listing.name}</h1>
          <p className="sm mut">Rented from {b.listing.providerName} · {b.payment?.depositStatus === "REFUNDED" ? "deposit refunded" : "deposit settled"}</p>
        </div>
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {tried && (!values.rating || values.comment.trim().length < MIN) && <Alert kind="er">Please rate the outfit and write at least {MIN} characters.</Alert>}
      <div className="card card-pr col" style={{ gap: 20 }}>
        <ReviewForm values={values} tried={tried} min={MIN} onChange={(v) => setValues((o) => ({ ...o, ...v }))} />
        <div className="row sp">
          <span className="xs mut">Reviews are public and show your first name and last initial.</span>
          <SubmitButton type="button" busy={busy} busyLabel="Posting…" onClick={post}>Post review</SubmitButton>
        </div>
      </div>
    </>,
  );
}
