"use client";
// #307, #312, #313, #318 Requests and rentals (FR-044, UC-07 step 5, figure 5.6): tabs by stage, the
// list on the left and the chosen booking on the right; accept (#450) or reject with a reason
// shared with the customer (#451, D10); toasts #406, #407 wording from the provider's side.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking, type BookingList, type ProviderTab } from "@/lib/api/bookings";
import { daysLabel } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { BOOKING_BADGE, handoverWord } from "../status";
import type { ProviderAsk } from "./ProviderActions";
import { ProviderDialogs } from "./ProviderDialogs";
import { RequestDetail } from "./RequestDetail";

const TABS: { id: ProviderTab; label: string }[] = [
  { id: "new", label: "New requests" },
  { id: "handover", label: "To hand over" },
  { id: "out", label: "Out now" },
  { id: "returns", label: "Returns to check" },
];
const EMPTY: Record<ProviderTab, string> = {
  new: "No requests right now",
  handover: "Nothing to hand over",
  out: "No outfits out right now",
  returns: "No returns to check",
};

export function RequestsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const tab = (TABS.find((t) => t.id === params.get("tab"))?.id ?? "new") as ProviderTab;
  const [data, setData] = useState<BookingList<ProviderTab> | null>(null);
  const [error, setError] = useState("");
  const [chosen, setChosen] = useState<number | null>(null);
  const [asking, setAsking] = useState<"accept" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<ProviderAsk | null>(null);

  const load = useCallback(() => {
    bookingsApi.requests(tab).then((d) => (setData(d), setError("")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [tab]);
  useEffect(load, [load]);

  const items = data?.items ?? [];
  const current: Booking | undefined = items.find((b) => b.bookingId === chosen) ?? items[0];

  async function answer(kind: "accept" | "reject") {
    if (!current) return;
    setAsking(null);
    setBusy(true);
    try {
      if (kind === "accept") {
        await bookingsApi.accept(current.bookingId);
        toast.show({ kind: "ok", title: "Request accepted", text: `${current.customer.shortName} can now pay rent and deposit.` });
      } else {
        await bookingsApi.reject(current.bookingId, reason);
        toast.show({ kind: "ok", title: "Request rejected", text: `${current.customer.shortName} was told. Nothing was charged.` });
      }
      setReason("");
      setChosen(null);
      load();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: kind === "accept" ? "Couldn’t accept" : "Couldn’t reject", text: err.message });
      load();
    } finally {
      setBusy(false);
    }
  }

  const replace = (b: Booking) => setData((d) => d && { ...d, items: d.items.map((x) => (x.bookingId === b.bookingId ? b : x)) });

  // Later steps (#308 to #311): the card updates in place and the tab counts are refreshed.
  async function act(run: () => Promise<Booking>, title: string, text: string) {
    setStep(null);
    try {
      replace(await run());
      bookingsApi.requests(tab).then((d) => setData((o) => o && { ...o, counts: d.counts }), () => undefined);
      toast.show({ kind: "ok", title, text });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t do that", text: err.message });
    }
  }

  function confirmStep(response?: string) {
    if (!current || !step) return;
    const id = current.bookingId;
    if (step === "handover") act(() => bookingsApi.handOver(id), "Marked as handed over", "Rental is now active.");
    if (step === "returned") act(() => bookingsApi.markReturned(id), "Marked as returned", "Compare the photos, then release the deposit.");
    if (step === "release") act(() => bookingsApi.releaseDeposit(id), "Deposit refunded", `${current.customer.shortName} gets it back.`);
    if (step === "respond" && response) act(() => bookingsApi.respond(id, response), "Response sent", "An admin will review both sides.");
  }

  return (
    <div className="pad col" style={{ gap: 20 }}>
      <h1 className="h1">Requests and rentals</h1>
      <div className="tabs" role="tablist" aria-label="Rental stage">
        {TABS.map((t) => (
          <span key={t.id} className={t.id === tab ? "on" : undefined}>
            <button type="button" role="tab" aria-selected={t.id === tab}
              onClick={() => (setChosen(null), router.replace(`/provider/requests?tab=${t.id}`))}>
              {t.label}{data ? ` (${data.counts[t.id]})` : ""}
            </button>
          </span>
        ))}
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {data === null && !error && <div className="sk" style={{ width: "60%" }} />}
      {data && items.length === 0 && (
        <div className="box empty">
          <div className="ei"><svg className="ic ic24" viewBox="0 0 24 24" aria-hidden style={{ transform: "rotate(-45deg)" }}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg></div>
          <h2 className="h2">{EMPTY[tab]}</h2>
          <p className="sm mut">New rental requests show up here.</p>
          <Link href="/provider/listings" className="btn btn-s">Check my listings</Link>
        </div>
      )}
      {current && (
        <div className="req-g">
          <aside className="box" style={{ padding: 0 }} aria-label="Bookings">
            {items.map((b) => (
              <button key={b.bookingId} type="button" className={b.bookingId === current.bookingId ? "li on" : "li"}
                aria-current={b.bookingId === current.bookingId} onClick={() => setChosen(b.bookingId)}>
                <ListingPhoto url={b.listing.coverUrl ?? undefined} small style={{ width: 52 }} />
                <div>
                  <div className="row sp">
                    <b className="sm">{b.customer.shortName}</b>
                    <span className={`bdg ${BOOKING_BADGE[b.status].cls}`}>{tab === "new" ? `${b.days} days` : BOOKING_BADGE[b.status].label}</span>
                  </div>
                  <div className="xs mut">{b.listing.name}</div>
                  <div className="xs mut">{daysLabel(b.startDate, b.endDate)} · {handoverWord(b.handoverOption)}</div>
                </div>
              </button>
            ))}
          </aside>
          <RequestDetail booking={current} busy={busy} onAccept={() => setAsking("accept")} onReject={() => setAsking("reject")}
            onChange={replace} onAsk={setStep}
            onReport={(text, claim) => act(() => bookingsApi.reportDamage(current.bookingId, text, claim), "Damage reported", "An admin will review it.")} />
        </div>
      )}
      {step && current && <ProviderDialogs ask={step} booking={current} onCancel={() => setStep(null)} onConfirm={confirmStep} />}
      {asking === "accept" && current && (
        <Dialog title="Accept this request?" cancelLabel="Cancel" confirmLabel="Accept"
          text={`${current.customer.shortName} · ${daysLabel(current.startDate, current.endDate)} · ${handoverWord(current.handoverOption)}. She can then pay; the dates are held for her.`}
          onCancel={() => setAsking(null)} onConfirm={() => answer("accept")} />
      )}
      {asking === "reject" && current && (
        <Dialog title="Reject this request?" danger cancelLabel="Cancel" confirmLabel="Reject"
          text={`${current.customer.shortName} will be told. Nothing is charged.`}
          onCancel={() => setAsking(null)} onConfirm={() => answer("reject")}>
          <div style={{ marginTop: 14 }}>
            <Field label="Reason (shared with customer)" maxLength={255} value={reason} placeholder="e.g. Outfit is being altered"
              onChange={(e) => setReason(e.target.value)} />
          </div>
        </Dialog>
      )}
    </div>
  );
}
