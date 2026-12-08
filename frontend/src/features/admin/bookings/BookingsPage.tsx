"use client";
// #345 to #352 Bookings (F21, FR-061, UC-09): status chips with counts, the bookings table, the
// open booking beside it, overdue returns (#347) and "No overdue returns" (#348), CSV export.
import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApiError, downloadFile } from "@/lib/api/client";
import { adminBookingsApi, type AdminBookingDetail, type AdminBookingPage, type BookingFilter } from "@/lib/api/adminBookings";
import { bookingCode, daysLabel, pkr } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { BookingCard } from "./BookingCard";
import { badgeFor, depositText, FILTER_CHIPS } from "./bookingLabels";

export function BookingsPage() {
  const toast = useToast();
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminBookingPage | null>(null);
  const [open, setOpen] = useState<AdminBookingDetail | null>(null);
  const [error, setError] = useState("");

  const fail = (err: unknown) => {
    if (!(err instanceof ApiError)) throw err;
    setError(err.message);
  };
  const load = useCallback(() => adminBookingsApi.list(filter, page).then((d) => (setData(d), setError("")), fail), [filter, page]);
  useEffect(() => void load(), [load]);

  function cancelled(b: AdminBookingDetail) {
    setOpen(b);
    load();
    toast.show({ kind: "ok", title: "Booking cancelled", text: b.paid ? `${pkr(b.paid)} refunded. Both sides were notified.` : "Both sides were notified." });
  }

  async function exportCsv() {
    try {
      await downloadFile(`/admin/bookings/export.csv?filter=${filter}`, "stylelease-bookings.csv");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Export failed", text: err.message });
    }
  }

  const empty = data !== null && data.items.length === 0;
  const from = data ? (data.page - 1) * 10 + 1 : 0;
  return (
    <div className="pad col" style={{ gap: 20 }}>
      <div className="row sp">
        <h1 className="h1">Bookings</h1>
        <button type="button" className="btn btn-s btn-sm" onClick={exportCsv}>Export CSV</button>
      </div>
      <div className="row" style={{ gap: 8 }} role="group" aria-label="Filter by status">
        {FILTER_CHIPS.map(([id, label]) => (
          <button key={id} type="button" className={`chip${id === filter ? " on" : ""}`} aria-pressed={id === filter}
            onClick={() => (setFilter(id), setPage(1), setOpen(null))}>
            {label}{data ? ` (${data.counts[id]})` : ""}
          </button>
        ))}
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      <div className="row" style={{ gap: 24, alignItems: "flex-start" }}>
        <div style={{ flex: "2 1 680px", minWidth: 0 }}>
          {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
          {empty && (
            <div className="box empty">
              <div className="ei" style={{ background: "var(--oks)", color: "var(--ok)" }}><Check size={24} strokeWidth={1.5} aria-hidden /></div>
              <h2 className="h3">{filter === "overdue" ? "No overdue returns" : "No bookings here"}</h2>
              <p className="mut">{filter === "overdue" ? "Every active rental is within its return date." : "Bookings with this status show up here."}</p>
            </div>
          )}
          {data && !empty && (
            <>
              <div className="tw">
                <table className="tbl">
                  <thead><tr><th>Booking</th><th>Outfit</th><th>Customer → Provider</th><th>Dates</th><th>Status</th><th>Paid</th><th>Deposit</th></tr></thead>
                  <tbody>
                    {data.items.map((r) => {
                      const badge = badgeFor(r);
                      return (
                        <tr key={r.bookingId} style={{ background: r.bookingId === open?.bookingId ? "var(--reds)" : "transparent" }}>
                          <td>
                            {/* A link, as on the board; it opens the booking beside the list. */}
                            <a href={`#${bookingCode(r.bookingId)}`} onClick={(e) => (e.preventDefault(), adminBookingsApi.get(r.bookingId).then(setOpen, fail))}>
                              {bookingCode(r.bookingId)}
                            </a>
                          </td>
                          <td>{r.outfit ?? "Untitled outfit"}</td>
                          <td className="xs">{r.customerName} → {r.providerName}</td>
                          <td className="xs">{daysLabel(r.startDate, r.endDate)}</td>
                          <td><span className={`bdg ${badge.cls}`}>{badge.label}</span></td>
                          <td className="n">{r.paid ? pkr(r.paid) : "—"}</td>
                          <td className="xs">{depositText(r)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="row sp xs mut" style={{ marginTop: 12 }}>
                <span>Showing {from}–{from + data.items.length - 1} of {data.total.toLocaleString("en-US")}</span>
                {data.pages > 1 && (
                  <div className="row" style={{ gap: 6 }}>
                    {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
                      <button key={p} type="button" className={`chip${p === data.page ? " on" : ""}`} onClick={() => setPage(p)}>{p}</button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        {open && <div style={{ flex: "0 1 466px", minWidth: 0 }}><BookingCard key={`${open.bookingId}-${open.status}`} booking={open} onCancelled={cancelled} /></div>}
      </div>
    </div>
  );
}
