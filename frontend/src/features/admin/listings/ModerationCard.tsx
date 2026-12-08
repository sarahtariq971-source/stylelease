"use client";
// #335 to #338 the open listing: photos, history and reports, the note to the provider, and the
// decisions figure 5.6 allows for a Flagged listing (dismiss → Active, remove → Removed) plus "Ask
// provider to fix", which only sends the note. The AI attribute tile is 8th semester and left out.
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminListingsApi, type AdminListingDetail } from "@/lib/api/adminListings";
import { listingCode } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { ADMIN_LISTING_BADGE, longDay, shortDay } from "./listingLabels";

export type Decision = "dismiss" | "fix" | "remove";
type Props = { listing: AdminListingDetail; onDecided: (decision: Decision, before: AdminListingDetail, after: AdminListingDetail) => void };

export function ModerationCard({ listing: l, onDecided }: Props) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const flagged = l.status === "FLAGGED";
  const badge = flagged ? { label: "Hidden while under review", cls: "b-wa" } : ADMIN_LISTING_BADGE[l.status];
  const facts = [l.providerName, l.listedDate && `listed ${longDay(l.listedDate)}`,
    `${l.completedRentals} completed rental${l.completedRentals === 1 ? "" : "s"}`,
    l.rating.average ? `${l.rating.average.toFixed(1)} ★` : null].filter(Boolean).join(" · ");

  async function decide(decision: Decision) {
    const call = { dismiss: adminListingsApi.dismiss, fix: adminListingsApi.askFix, remove: adminListingsApi.remove }[decision];
    setBusy(true);
    setNoteError("");
    try {
      onDecided(decision, l, await call(l.listingId, note));
      setNote("");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (err.fields.note) setNoteError(err.fields.note);
      else toast.show({ kind: "er", title: "Action failed", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card col" style={{ gap: 14, padding: 24 }} aria-label={l.name ?? "Listing"}>
      <div className="row sp">
        <div>
          <span className="kick">{listingCode(l.listingId)}{l.reportCount ? ` · reported ${l.reportCount} time${l.reportCount === 1 ? "" : "s"}` : ""}</span>
          <h2 className="h3" style={{ marginTop: 6 }}>{l.name ?? "Untitled outfit"}</h2>
          <p className="xs mut">{facts}</p>
        </div>
        <span className={`bdg ${badge.cls}`}>{badge.label}</span>
      </div>
      <div className="g4" style={{ gap: 10 }}>
        {(l.photos.length ? l.photos.slice(0, 4) : [undefined]).map((url, i) => <ListingPhoto key={url ?? i} url={url} />)}
      </div>
      {l.reports.length > 0 && (
        <div className="box col" style={{ gap: 10 }}>
          <b className="sm">Reports</b>
          {l.reports.map((r, i) => (
            <div key={i} className="sm"><b>Customer · {shortDay(r.reportDate)}:</b> &ldquo;{r.reason}.&rdquo;</div>
          ))}
        </div>
      )}
      {flagged && (
        <>
          <div className={`fld${noteError ? " err" : ""}`}>
            <label htmlFor="mod-note">Note to provider (sent with your decision)</label>
            <textarea id="mod-note" className="in" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="Please replace photos with unedited daylight photos." />
            {noteError && <span className="msg">{noteError}</span>}
          </div>
          <div className="row end">
            <button type="button" className="btn btn-s" disabled={busy} onClick={() => decide("dismiss")}>Dismiss report, keep live</button>
            <button type="button" className="btn btn-s" disabled={busy} onClick={() => decide("fix")}>Ask provider to fix</button>
            <button type="button" className="btn btn-d" disabled={busy}
              onClick={() => (note.trim().length < 5 ? setNoteError("Write a note for the provider") : setAsking(true))}>
              Remove listing
            </button>
          </div>
        </>
      )}
      {asking && (
        <Dialog title={`Remove listing ${listingCode(l.listingId)}?`} danger cancelLabel="Cancel" confirmLabel="Remove listing"
          text={`The provider is notified with your note.${l.futureBookings ? ` ${l.futureBookings} future booking${l.futureBookings === 1 ? "" : "s"} will be cancelled and refunded.` : ""}`}
          onCancel={() => setAsking(false)} onConfirm={() => (setAsking(false), decide("remove"))} />
      )}
    </section>
  );
}
