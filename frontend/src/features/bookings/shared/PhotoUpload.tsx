"use client";
// Adds condition photos (#211, #308, dialog #445 wording): JPG or PNG, 8 MB each, at least 3 before
// handover or return; the server checks each file again. Toast #412 when they are saved.
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking, type PhotoType } from "@/lib/api/bookings";
import { useToast } from "@/components/ui/Toast";

const HINTS = ["Front", "Back", "Dupatta", "Close-up"];

type Props = { booking: Booking; type: PhotoType; onSaved: (b: Booking) => void };

export function PhotoUpload({ booking, type, onSaved }: Props) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const count = booking.photos.filter((p) => p.type === type).length;

  async function add(files: File[]) {
    setBusy(true);
    let latest: Booking | null = null;
    try {
      for (const file of files) latest = await bookingsApi.addPhoto(booking.bookingId, type, file);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Photo not added", text: err.message });
    } finally {
      setBusy(false);
    }
    if (latest) {
      onSaved(latest);
      const n = latest.photos.filter((p) => p.type === type).length;
      toast.show({ kind: "ok", title: "Photos uploaded", text: `${n} ${type === "BEFORE" ? "handover" : "return"} photo${n === 1 ? "" : "s"} saved.` });
    }
  }

  return (
    <div className="phg">
      {HINTS.slice(0, Math.max(1, 4 - (count % 4))).map((hint, i) => (
        <label key={hint} className="ph sq ph-add" aria-busy={busy}>
          {busy && i === 0 ? <span className="spin animate-spin" aria-label="Uploading" /> : <span className="sm">+ {count ? "Photo" : hint}</span>}
          <input type="file" accept="image/jpeg,image/png" multiple className="sr-only" disabled={busy}
            aria-label={`Add ${type === "BEFORE" ? "handover" : "return"} photos`}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length) add(files);
            }} />
        </label>
      ))}
    </div>
  );
}
