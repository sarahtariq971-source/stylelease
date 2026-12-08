"use client";
// #209 to #218 "What happens now": the customer's next step for each status of figure 5.6.
import Link from "next/link";
import type { Booking } from "@/lib/api/bookings";
import { longDay, pkr } from "@/lib/format";
import { Stars } from "@/components/ui/Stars";
import { ConditionPhotos, PhotoSet } from "../shared/ConditionPhotos";
import { PhotoUpload } from "../shared/PhotoUpload";

type Props = {
  booking: Booking;
  onChange: (b: Booking) => void;
  onAsk: (what: "cancel" | "received" | "report" | "respond") => void;
};

function Panel({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="card card-pr col" style={{ gap: 12 }}>
      <span className="kick">What happens now</span>
      <h2 className="h3">{title}</h2>
      <p className="sm mut">{text}</p>
      {children}
    </div>
  );
}

export function NowPanel({ booking: b, onChange, onAsk }: Props) {
  const provider = b.listing.providerName;
  const outfit = `/outfits/${b.listing.listingId}`;
  const d = b.damage;
  switch (b.status) {
    case "PENDING_APPROVAL":
      return <Panel title="Waiting for the provider" text={`${provider} will reply soon. You pay only after they accept.`}>
        <div className="row"><button type="button" className="btn btn-s btn-sm" onClick={() => onAsk("cancel")}>Cancel request</button></div>
      </Panel>;
    case "ACCEPTED":
    case "PAYMENT_PENDING":
      return <Panel title="Pay to confirm" text="Your request was accepted. Pay rent and deposit to lock the dates.">
        <div className="row"><Link href={`/rentals/${b.bookingId}/pay`} className="btn btn-p btn-sm">Pay {pkr(b.amounts.total)}</Link></div>
      </Panel>;
    case "CONFIRMED":
      return <Panel title="Upload handover photos" text="At pickup, photograph the outfit so its condition is on record for the return.">
        {b.photos.length > 0 && <PhotoSet booking={b} type="BEFORE" />}
        <PhotoUpload booking={b} type="BEFORE" onSaved={onChange} />
        <p className="xs mut">Take at least 3 photos at {b.handoverOption === "DELIVERY" ? "delivery" : "pickup"}. The provider uploads theirs too. JPG/PNG, 8 MB each.</p>
        <div className="row"><button type="button" className="btn btn-s btn-sm" onClick={() => onAsk("received")}>Mark as received</button></div>
      </Panel>;
    case "RENTAL_ACTIVE":
      return <>
        <Panel title="Enjoy your rental" text={`Return by ${longDay(b.endDate)}. Late returns can be charged from the deposit.`} />
        <div className="box col" style={{ gap: 14 }}>
          <b>Condition photos</b>
          <PhotoSet booking={b} type="BEFORE" />
          <PhotoSet booking={b} type="AFTER" empty="Upload your return photos when you hand the outfit back." />
          <PhotoUpload booking={b} type="AFTER" onSaved={onChange} />
          <div className="row"><button type="button" className="btn btn-l" style={{ color: "var(--er)" }} onClick={() => onAsk("report")}>Report damage</button></div>
        </div>
      </>;
    case "RETURNED":
      return <><Panel title="Provider is checking the outfit" text={`${provider} compares the return photos with the handover photos, then releases your deposit.`} /><ConditionPhotos booking={b} /></>;
    case "DAMAGE_REPORTED":
    case "DISPUTE_UNDER_REVIEW":
      return <>
        <Panel title={b.status === "DAMAGE_REPORTED" ? "Damage reported" : "Under admin review"}
          text={d?.reportedByProvider ? "The provider reported damage. An admin will compare the before and after photos." : "You reported a problem. An admin will compare the before and after photos."}>
          {d && <div className="alert a-er"><span><b>{d.reportedByProvider ? "Provider’s report" : "Your report"}:</b> “{d.description}”{d.claimAmount ? ` Claimed ${pkr(d.claimAmount)} of the deposit.` : ""}</span></div>}
          {d?.response && <div className="alert a-go"><span><b>{d.reportedByProvider ? "Your response" : "Provider’s response"}:</b> “{d.response}”</span></div>}
          {b.status === "DAMAGE_REPORTED" && d?.reportedByProvider && (
            <div className="row"><button type="button" className="btn btn-s btn-sm" onClick={() => onAsk("respond")}>Add my response</button></div>
          )}
          {b.status === "DAMAGE_REPORTED" && d && !d.reportedByProvider && <p className="xs mut">Waiting for the provider’s response.</p>}
        </Panel>
        <ConditionPhotos booking={b} />
        {/* More after photos can be added as evidence while the report is open (D12). */}
        <PhotoUpload booking={b} type="AFTER" onSaved={onChange} />
      </>;
    case "COMPLETED":
    case "REVIEW_SUBMITTED":
    case "DISPUTE_RESOLVED": {
      // F16: "Write review" once completed (#214, #216), or the posted review (#245).
      const review = b.review ? (
        <div className="box col" style={{ gap: 6 }}>
          <b className="sm">Your review</b>
          <Stars value={b.review.rating} />
          <p className="sm" style={{ margin: 0 }}>{b.review.comment}</p>
        </div>
      ) : b.status === "COMPLETED" ? (
        <Link href={`/rentals/${b.bookingId}/review`} className="btn btn-p btn-sm">Rate and review</Link>
      ) : null;
      return d?.status === "RESOLVED" ? (
        <><Panel title="Decision made" text="Read the admin decision below.">
          <div className="alert a-ok"><span><b>Admin decision:</b> {d.resolution} {pkr(d.providerAmount ?? 0)} paid to the provider, {pkr((b.payment?.depositAmount ?? 0) - (d.providerAmount ?? 0))} refunded to you.</span></div>
          <div className="row">{!b.review && review}<Link href={outfit} className="btn btn-s btn-sm">Rent again</Link></div>
          {b.review && review}
        </Panel><ConditionPhotos booking={b} /></>
      ) : (
        <><Panel title={b.review ? "Thank you for your review" : "Deposit refunded"} text={`${pkr(b.payment?.depositAmount ?? b.amounts.deposit)} is on its way back to you.`}>
          <div className="row">{!b.review && review}<Link href={outfit} className="btn btn-s btn-sm">Rent again</Link></div>
          {b.review && review}
        </Panel><ConditionPhotos booking={b} /></>
      );
    }
    case "REJECTED":
      return <Panel title="Request not accepted" text="No money was taken.">
        {b.rejectReason && <div className="alert a-go"><span><b>Provider note:</b> “{b.rejectReason}”</span></div>}
        <div className="row"><Link href="/browse" className="btn btn-s btn-sm">Find similar outfits</Link></div>
      </Panel>;
    case "CANCELLED":
      return <Panel title="You cancelled this booking"
        text={b.payment ? `${pkr(b.payment.rentalAmount + b.payment.depositAmount)} (rent and deposit) is being refunded.` : "Nothing was charged."}>
        <div className="row"><Link href={outfit} className="btn btn-s btn-sm">Rent again</Link></div>
      </Panel>;
  }
}
