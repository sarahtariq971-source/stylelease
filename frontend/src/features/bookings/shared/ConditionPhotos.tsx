"use client";
// Condition photos (FR-049, #212 to #216, #310, #359): before and after photos of one booking side by
// side. They are private (SRDS 4.2 items 8, 15), so each one is fetched with the access token.
import { useEffect, useState } from "react";
import { bookingsApi, type Booking, type PhotoType } from "@/lib/api/bookings";

function Photo({ bookingId, photoNo, label }: { bookingId: number; photoNo: number; label: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let url = "";
    bookingsApi.photo(bookingId, photoNo).then((u) => ((url = u), setSrc(u)), () => setFailed(true));
    return () => URL.revokeObjectURL(url);
  }, [bookingId, photoNo]);
  return (
    <div className={src ? "ph pic sq" : "ph sq"} aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element -- private photo loaded from the API (D2) */}
      {src ? <img src={src} alt={label} /> : <span className="xs">{failed ? "Couldn’t load" : ""}</span>}
    </div>
  );
}

const TITLE: Record<PhotoType, string> = { BEFORE: "Before · at handover", AFTER: "After · at return" };

export function PhotoSet({ booking, type, empty }: { booking: Booking; type: PhotoType; empty?: string }) {
  const list = booking.photos.filter((p) => p.type === type);
  return (
    <div className="col" style={{ gap: 8 }}>
      <b className="sm">{TITLE[type]} ({list.length})</b>
      {list.length ? (
        <div className="phg">
          {list.map((p, i) => (
            <Photo key={p.photoNo} bookingId={booking.bookingId} photoNo={p.photoNo} label={`${TITLE[type]} photo ${i + 1}`} />
          ))}
        </div>
      ) : (
        <p className="xs mut">{empty ?? "No photos yet."}</p>
      )}
    </div>
  );
}

export function ConditionPhotos({ booking }: { booking: Booking }) {
  return (
    <div className="box col" style={{ gap: 14 }}>
      <b>Condition photos</b>
      <PhotoSet booking={booking} type="BEFORE" />
      <PhotoSet booking={booking} type="AFTER" empty="Uploaded at return." />
    </div>
  );
}
