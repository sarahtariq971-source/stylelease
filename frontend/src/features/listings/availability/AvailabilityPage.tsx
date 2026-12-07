"use client";
// #299 to #306 Availability (FR-015): month view of one listing, block a range (#300, dialog #455,
// toast #395, saved #302), unblock, and the booked-date conflict from the server (#301).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { listingsApi, type Availability, type DateRange, type Listing } from "@/lib/api/listings";
import { daysLabel, listingCode } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { listingTitle } from "../status";
import { BookingsPanel } from "./BookingsPanel";
import { CalendarLegend } from "./CalendarLegend";
import { MonthCalendar } from "./MonthCalendar";
import { SelectionCard } from "./SelectionCard";

type Notice = { kind: "ok" | "er"; text: string } | null;
const overlapsMonth = (r: DateRange, y: number, m: number) =>
  r.startDate.slice(0, 7) <= `${y}-${String(m + 1).padStart(2, "0")}` && r.endDate.slice(0, 7) >= `${y}-${String(m + 1).padStart(2, "0")}`;

// Keyed on bfcacheId: opening the page from a link starts without an old selection or message,
// while browser back/forward keeps them (Next.js keeps visited pages alive).
export function AvailabilityPage() {
  const { bfcacheId } = useRouter();
  return <Calendar key={bfcacheId} />;
}

function Calendar() {
  const router = useRouter();
  const toast = useToast();
  const params = useSearchParams();
  const now = new Date();
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [data, setData] = useState<Availability | null>(null);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [sel, setSel] = useState<{ start: string; end: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const requested = Number(params.get("listing"));
  const listing = listings?.find((l) => l.listingId === requested) ?? listings?.[0] ?? null;
  const id = listing?.listingId;

  useEffect(() => {
    listingsApi.mine("all", "").then((r) => setListings(r.items), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setNotice({ kind: "er", text: err.message });
    });
  }, []);

  const load = useCallback(() => {
    if (id) listingsApi.availability(id).then(setData);
  }, [id]);
  useEffect(load, [load]);

  const blockedSlot = sel && data?.blocked.find((b) => b.startDate === sel.start && b.endDate === sel.end);

  // First click chooses a day, the second click ends the range; clicking a blocked day selects
  // that blocked range so it can be unblocked.
  function pick(day: string) {
    setNotice(null);
    if (sel && sel.start === sel.end && !blockedSlot)
      return setSel(day < sel.start ? { start: day, end: sel.start } : { start: sel.start, end: day });
    const slot = data?.blocked.find((b) => b.startDate <= day && day <= b.endDate);
    setSel(slot ? { start: slot.startDate, end: slot.endDate } : { start: day, end: day });
  }

  async function save(blocked: DateRange[], done: string) {
    if (!id) return;
    setBusy(true);
    try {
      setData(await listingsApi.saveBlocked(id, blocked));
      setNotice({ kind: "ok", text: done });
      setSel(null);
      return true;
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setNotice({ kind: "er", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function block() {
    if (!sel || !data) return;
    setAsking(false);
    const label = daysLabel(sel.start, sel.end);
    const kept = data.blocked.map(({ startDate, endDate }) => ({ startDate, endDate }));
    if (await save([...kept, { startDate: sel.start, endDate: sel.end }], `Saved. ${label} are now blocked and hidden from date searches.`))
      toast.show({ kind: "ok", title: "Dates blocked", text: `${label} are unavailable.` });
  }

  function unblock() {
    if (!sel || !data) return;
    const kept = data.blocked.filter((b) => !(b.startDate === sel.start && b.endDate === sel.end));
    save(kept.map(({ startDate, endDate }) => ({ startDate, endDate })), `Saved. ${daysLabel(sel.start, sel.end)} are available again.`);
  }

  const move = (step: number) => {
    setYm(({ y, m }) => ({ y: m + step < 0 ? y - 1 : m + step > 11 ? y + 1 : y, m: (m + step + 12) % 12 }));
  };
  const atStart = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const monthLabel = new Date(ym.y, ym.m, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });

  return (
    <>
      <div className="topb">
        <Link href="/provider/listings" className="btn btn-l">← My listings</Link>
        {listings && listings.length > 0 && (
          <select className="in" aria-label="Listing" style={{ width: "auto", minHeight: 40, maxWidth: "100%" }} value={id}
            onChange={(e) => (setSel(null), setNotice(null), router.replace(`/provider/availability?listing=${e.target.value}`))}>
            {listings.map((l) => (
              <option key={l.listingId} value={l.listingId}>{listingTitle(l)} · {listingCode(l.listingId)}</option>
            ))}
          </select>
        )}
      </div>
      <div className="pad col" style={{ gap: 20 }}>
        <div className="row sp">
          <div>
            <span className="kick">FR-015 · Availability management</span>
            <h1 className="h1" style={{ marginTop: 6 }}>Availability</h1>
          </div>
          <div className="row">
            <button type="button" className="ib" aria-label="Previous month" disabled={atStart} onClick={() => move(-1)}>‹</button>
            <b>{monthLabel}</b>
            <button type="button" className="ib" aria-label="Next month" onClick={() => move(1)}>›</button>
          </div>
        </div>
        {notice && <Alert kind={notice.kind}>{notice.text}</Alert>}
        {listings?.length === 0 ? (
          <div className="box empty">
            <h2 className="h3">No outfits listed yet</h2>
            <p className="mut">Add an outfit first, then choose the dates it is not available.</p>
            <Link href="/provider/listings/new" className="btn btn-p">Add your first outfit</Link>
          </div>
        ) : (
          <div className="avl">
            <div className="box avl-cal">
              <MonthCalendar year={ym.y} month={ym.m} data={data} selection={sel} onPick={pick} />
              <CalendarLegend />
            </div>
            <aside className="col" style={{ gap: 16 }}>
              {sel && (
                <SelectionCard start={sel.start} end={sel.end} blocked={Boolean(blockedSlot)} busy={busy}
                  onAction={blockedSlot ? unblock : () => setAsking(true)} onClear={() => setSel(null)} />
              )}
              <BookingsPanel bookings={(data?.bookings ?? []).filter((b) => overlapsMonth(b, ym.y, ym.m))} />
            </aside>
          </div>
        )}
      </div>
      {asking && sel && (
        <Dialog title={`Block ${daysLabel(sel.start, sel.end)}?`} text="Customers won’t be able to request these dates."
          cancelLabel="Cancel" confirmLabel="Block dates" onCancel={() => setAsking(false)} onConfirm={block} />
      )}
    </>
  );
}
