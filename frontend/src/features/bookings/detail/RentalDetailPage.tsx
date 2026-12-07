"use client";
// #209 to #228 Rental detail for the customer (FR-048, figure 5.6): status, the next step, condition
// photos, handover details and help. Cancel (#442 request, #443 paid booking), mark as received (#445),
// report (#446) and respond (#447); toasts #411, #413, #415.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking } from "@/lib/api/bookings";
import { bookingCode, daysLabel, pkr } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StateBox } from "@/features/browse/StateBox";
import { disputeCode, ReportDialog, RespondDialog } from "../shared/DamageDialogs";
import { StatusTimeline } from "../shared/StatusTimeline";
import { BOOKING_BADGE } from "../status";
import { NowPanel } from "./NowPanel";
import { HandoverDetails, HelpCard, OrderCard } from "./SideCards";

type Ask = "cancel" | "received" | "report" | "respond" | null;

export function RentalDetailPage({ id }: { id: number }) {
  const toast = useToast();
  const [b, setB] = useState<Booking | null | "gone">(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(() => {
    bookingsApi.get(id).then(setB, (err) => {
      if (!(err instanceof ApiError)) throw err;
      setB("gone");
    });
  }, [id]);
  useEffect(load, [load]);

  async function run(action: () => Promise<Booking>, ok: { title: string; text: string }) {
    setAsk(null);
    try {
      setB(await action());
      toast.show({ kind: "ok", ...ok });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t do that", text: err.message });
      load();
    }
  }

  if (b === null) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  if (b === "gone")
    return (
      <div className="scr" style={{ minHeight: "100vh" }}><SiteHeader />
        <div className="wrap sec-s"><StateBox title="Booking not found" text="It may belong to another account.">
          <Link href="/rentals" className="btn btn-p">My rentals</Link></StateBox></div></div>
    );

  const badge = BOOKING_BADGE[b.status];
  const paid = b.status === "CONFIRMED";
  const beforeCount = b.photos.filter((p) => p.type === "BEFORE").length;

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <div className="wrap sec-s">
        <Link href="/rentals" className="btn btn-l">← My rentals</Link>
        <div className="row sp" style={{ marginTop: 14 }}>
          <div>
            <span className="kick">Booking {bookingCode(b.bookingId)}</span>
            <h1 className="h1" style={{ marginTop: 6 }}>{b.listing.name}</h1>
            <p className="sm mut">{b.listing.providerName} · {daysLabel(b.startDate, b.endDate)} · {b.handoverOption === "PICKUP" ? "Pickup" : "Delivery"}</p>
          </div>
          <span className={`bdg ${badge.cls}`} style={{ fontSize: 14, padding: "8px 14px" }}>{badge.label}</span>
        </div>
        <div className="lay" style={{ marginTop: 24 }}>
          <StatusTimeline booking={b} />
          <section className="col" style={{ gap: 20 }}>
            <NowPanel booking={b} onChange={setB} onAsk={setAsk} />
            {b.status !== "REJECTED" && b.status !== "CANCELLED" && <HandoverDetails booking={b} />}
          </section>
          <aside className="col" style={{ gap: 20 }}>
            <OrderCard booking={b} />
            <HelpCard booking={b} onReport={() => setAsk("report")} onCancel={() => setAsk("cancel")} />
          </aside>
        </div>
      </div>
      {ask === "cancel" && (
        <Dialog title={paid ? "Cancel this booking?" : "Cancel this request?"} danger
          text={paid ? `You’ll get ${pkr(b.amounts.total)} (rent and deposit) back. Cancelling is only possible before handover.` : `${b.listing.providerName} hasn’t replied yet. Nothing has been charged.`}
          cancelLabel={paid ? "Keep booking" : "Keep request"} confirmLabel={paid ? "Cancel booking" : "Cancel request"}
          onCancel={() => setAsk(null)}
          onConfirm={() => run(() => bookingsApi.cancel(b.bookingId, reason), paid ? { title: "Booking cancelled", text: "Your refund is on its way." } : { title: "Request cancelled", text: "Nothing was charged." })}>
          <div style={{ marginTop: 14 }}><Field label="Reason (optional)" maxLength={255} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
        </Dialog>
      )}
      {ask === "received" && (
        <Dialog title="Confirm you received the outfit?" cancelLabel="Not yet" confirmLabel="Confirm handover"
          text={beforeCount >= 3 ? "This starts your rental. Your handover photos are saved." : "Upload at least 3 handover photos first; the provider’s photos count too."}
          onCancel={() => setAsk(null)}
          onConfirm={() => run(() => bookingsApi.handOver(b.bookingId), { title: "Marked as handed over", text: "Rental is now active." })} />
      )}
      {ask === "report" && (
        <ReportDialog onCancel={() => setAsk(null)}
          onSend={(text) => run(() => bookingsApi.reportDamage(b.bookingId, text, 0), { title: "Damage reported", text: "An admin will review it." })} />
      )}
      {ask === "respond" && b.damage && (
        <RespondDialog code={disputeCode(b.damage.damageId)} onCancel={() => setAsk(null)}
          onSend={(text) => run(() => bookingsApi.respond(b.bookingId, text), { title: "Response sent", text: "An admin will review both sides." })} />
      )}
    </div>
  );
}
