// #286 Published. "View listing" opens the outfit page, which comes with F9; until then the card
// leads back to My listings (DECISIONS 4 Dec 2026: links to unbuilt features stay hidden).
import Link from "next/link";
import { listingCode } from "@/lib/format";

export function PublishedCard({ listingId, onAddAnother }: { listingId: number; onAddAnother: () => void }) {
  return (
    <section className="card card-pr ctr" style={{ padding: "48px 24px" }}>
      <span className="kick">Listing is live · {listingCode(listingId)}</span>
      <h2 className="h1" style={{ marginTop: 8 }}>
        Your outfit is now in search
      </h2>
      <div className="orn">
        <i />
      </div>
      <p className="mut" style={{ margin: "14px auto 0", maxWidth: "46ch" }}>
        Customers can find it by occasion, size, colour and dates. You&apos;ll be notified of each request.
      </p>
      <div className="row" style={{ justifyContent: "center", marginTop: 20 }}>
        <Link href="/provider/listings" className="btn btn-p">
          My listings
        </Link>
        <button type="button" className="btn btn-s" onClick={onAddAnother}>
          Add another
        </button>
      </div>
    </section>
  );
}
