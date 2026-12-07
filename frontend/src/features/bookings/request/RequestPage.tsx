"use client";
// #177 to #186 Request a rental (FR-041 to FR-043, FR-047, UC-07 steps 1 to 4, figure 5.5.8
// requestBooking → checkAvailability → <<Item Unavailable>>): dates, handover and a note, checked
// on the page and again by the server; request sent #181, toasts #404 and #405.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import type { HandoverOption } from "@/lib/api/auth";
import { bookingsApi, type RentalDays } from "@/lib/api/bookings";
import { outfitsApi, type OutfitDetail } from "@/lib/api/outfits";
import { useAuth } from "@/lib/auth/useAuth";
import { addDays, parseDay } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StateBox } from "@/features/browse/StateBox";
import { BookingSteps } from "../BookingSteps";
import { DatesBox, isTaken } from "./DatesBox";
import { HandoverBox } from "./HandoverBox";
import { RequestSent } from "./RequestSent";
import { RequestSummary } from "./RequestSummary";

function firstTaken(start: string, days: number, outfit: OutfitDetail) {
  for (let i = 0; i <= days; i++) {
    const day = addDays(start, i);
    if (isTaken(day, outfit.unavailable)) return day;
  }
  return null;
}

export function RequestPage({ id }: { id: number }) {
  const { user } = useAuth();
  const toast = useToast();
  const [outfit, setOutfit] = useState<OutfitDetail | null | "gone">(null);
  const [start, setStart] = useState("");
  const [days, setDays] = useState<RentalDays>(3);
  const [handover, setHandover] = useState<HandoverOption>("PICKUP");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<number | null>(null);

  useEffect(() => {
    outfitsApi.get(id).then((o) => (setOutfit(o), setHandover(o.handoverOptions[0] ?? "PICKUP")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setOutfit("gone");
    });
  }, [id]);

  if (outfit === null) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  if (outfit === "gone")
    return (
      <div className="scr" style={{ minHeight: "100vh" }}>
        <SiteHeader />
        <div className="wrap sec-s">
          <StateBox title="This outfit is no longer listed" text="The provider removed it or it is under review.">
            <Link href="/browse" className="btn btn-p">See similar outfits</Link>
          </StateBox>
        </div>
      </div>
    );

  const taken = start ? firstTaken(start, days, outfit) : null;
  const clash = taken ? `${parseDay(taken).getDate()} ${parseDay(taken).toLocaleString("en-GB", { month: "short" })} is already booked by another customer. Choose dates that don’t overlap the gold days.` : "";
  const noAddress = handover === "DELIVERY" && !user?.location;

  async function send() {
    if (!start || !outfit || outfit === "gone") return;
    setBusy(true);
    setError("");
    try {
      const booking = await bookingsApi.request({ listingId: id, startDate: start, days, handoverOption: handover, customerNote: note });
      setSent(booking.bookingId);
      toast.show({ kind: "ok", title: "Request sent", text: `${outfit.provider.name} will reply soon.` });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
      if (err.code === "DATES_UNAVAILABLE") {
        toast.show({ kind: "er", title: "Dates unavailable", text: err.message });
        outfitsApi.get(id).then(setOutfit, () => undefined);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <div className="wrap sec-s">
        <Link href={`/outfits/${id}`} className="btn btn-l">← Back to outfit</Link>
        <BookingSteps at={sent ? 1 : 0} />
        {sent ? (
          <RequestSent bookingId={sent} providerName={outfit.provider.name} />
        ) : (
          <>
            {/* Title and any date message sit above both columns, so the summary card starts level
                with the dates box (Khadija, 7 Dec 2026). */}
            <h1 className="h2" style={{ marginTop: 24 }}>Request this outfit</h1>
            {(clash || error) && <Alert kind="er" style={{ marginTop: 16 }}>{clash || error}</Alert>}
            <div className="split" style={{ marginTop: 22 }}>
              <div className="col" style={{ gap: 22 }}>
                <DatesBox start={start} days={days} unavailable={outfit.unavailable} clash={Boolean(clash)}
                  onStart={(d) => (setStart(d), setError(""))} onDays={(d) => (setDays(d), setError(""))} />
                <HandoverBox options={outfit.handoverOptions} value={handover} providerName={outfit.provider.name}
                  city={outfit.provider.city} deliveryFee={outfit.deliveryFee} address={user?.location ?? null} onChange={setHandover} />
                <div className="box">
                  <label htmlFor="note"><b>3 · Note to provider (optional)</b></label>
                  <textarea id="note" className="in" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
                    placeholder="For example: the event date, or a question about the fit." style={{ marginTop: 10, minHeight: 80 }} />
                </div>
              </div>
              <RequestSummary outfit={outfit} days={days} delivery={handover === "DELIVERY"} busy={busy}
                ready={Boolean(start) && !clash && !noAddress} onSend={send} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
