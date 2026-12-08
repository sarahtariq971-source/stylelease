// #261 "Needs your action": requests to answer, handovers today and returns to check. The board's
// "Reply in 19 h", "4 pm" and "check in 24 h" need a deadline or a time the documents do not have,
// so the badges show the waiting time, "Handover today" and "check now" (DECISIONS 8 Dec 2026).
import Link from "next/link";
import type { Booking } from "@/lib/api/bookings";
import type { ActionItem } from "@/lib/api/providerDashboard";
import { daysLabel, pkr } from "@/lib/format";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { handoverWord } from "../status";
import type { Answer } from "../provider/AnswerDialog";

const waiting = (hours: number | null) =>
  hours === null ? "New request" : hours < 1 ? "Waiting < 1 h" : hours < 48 ? `Waiting ${hours} h` : `Waiting ${Math.floor(hours / 24)} days`;

const open = (b: Booking, tab: string) => `/provider/requests?tab=${tab}&booking=${b.bookingId}`;

function Row({ item, onAnswer }: { item: ActionItem; onAnswer: (kind: Answer, b: Booking) => void }) {
  const b = item.booking;
  const who = `${b.customer.shortName} · ${b.listing.name ?? "Untitled outfit"}`;
  const photo = <ListingPhoto url={b.listing.coverUrl ?? undefined} style={{ padding: 0, outlineOffset: -5 }} />;
  if (item.kind === "request") {
    return (
      <div className="act">
        {photo}
        <div>
          <span className="bdg b-wa">{waiting(item.waitingHours)}</span>
          <b className="sm" style={{ display: "block", marginTop: 4 }}>{who} · {daysLabel(b.startDate, b.endDate)}</b>
          <span className="xs mut">{b.handoverOption === "DELIVERY" ? "Delivery" : "Pickup"} · {pkr(b.amounts.rent)}</span>
        </div>
        <div className="row">
          <button type="button" className="btn btn-s btn-sm" onClick={() => onAnswer("reject", b)}>Reject</button>
          <button type="button" className="btn btn-p btn-sm" onClick={() => onAnswer("accept", b)}>Accept</button>
        </div>
      </div>
    );
  }
  const handover = item.kind === "handover";
  return (
    <div className="act">
      {photo}
      <div>
        <span className={`bdg ${handover ? "b-fe" : "b-go"}`}>{handover ? "Handover today" : "Returned · check now"}</span>
        <b className="sm" style={{ display: "block", marginTop: 4 }}>{who}</b>
        <span className="xs mut">
          {handover ? `Upload before photos at ${handoverWord(b.handoverOption)}` : "Compare return photos, then release deposit"}
        </span>
      </div>
      {handover
        ? <Link href={open(b, "handover")} className="btn btn-p btn-sm">Upload photos</Link>
        : <Link href={open(b, "returns")} className="btn btn-s btn-sm">Check return</Link>}
    </div>
  );
}

export function ActionList({ items, onAnswer }: { items: ActionItem[]; onAnswer: (kind: Answer, b: Booking) => void }) {
  return (
    <section className="box pd-act">
      <div className="row sp">
        <h2 className="h3">Needs your action</h2>
        <Link href="/provider/requests" className="btn btn-l xs">All requests</Link>
      </div>
      {items.length === 0
        ? <p className="sm mut" style={{ padding: "14px 0" }}>Nothing needs you right now. New requests, handovers and returns show up here.</p>
        : items.map((it) => <Row key={`${it.kind}-${it.booking.bookingId}`} item={it} onAnswer={onAnswer} />)}
    </section>
  );
}
