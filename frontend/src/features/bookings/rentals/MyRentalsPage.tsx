"use client";
// #199 to #208 My rentals (FR-048, FR-058): active and upcoming, requests, history, cancelled and
// rejected, each a filter of the customer's own bookings (SRDS 4.2 item 9); empty #203.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type BookingList, type CustomerTab } from "@/lib/api/bookings";
import { Alert } from "@/components/ui/Alert";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RentalRow } from "./RentalRow";

const TABS: { id: CustomerTab; label: string }[] = [
  { id: "active", label: "Active & upcoming" },
  { id: "requests", label: "Requests" },
  { id: "history", label: "History" },
  { id: "cancelled", label: "Cancelled & rejected" },
];

export function MyRentalsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get("tab"))?.id ?? "active") as CustomerTab;
  const [data, setData] = useState<BookingList<CustomerTab> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    bookingsApi.mine(tab).then((d) => (setData(d), setError("")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [tab]);

  const none = data !== null && Object.values(data.counts).every((n) => n === 0);

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <div className="wrap sec-s col" style={{ gap: 20 }}>
        <div className="row sp">
          <div>
            <span className="kick">Account</span>
            <h1 className="h1" style={{ marginTop: 6 }}>My rentals</h1>
          </div>
          <Link href="/browse" className="btn btn-s">Find an outfit</Link>
        </div>
        <div className="tabs" role="tablist" aria-label="Rentals">
          {TABS.map((t) => (
            <span key={t.id} className={t.id === tab ? "on" : undefined}>
              <button type="button" role="tab" aria-selected={t.id === tab} onClick={() => router.replace(`/rentals?tab=${t.id}`)}>
                {t.label}{data && data.counts[t.id] ? ` (${data.counts[t.id]})` : ""}
              </button>
            </span>
          ))}
        </div>
        {error && <Alert kind="er">{error}</Alert>}
        {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
        {none && (
          <div className="box empty">
            <h2 className="h2">No rentals yet</h2>
            <p className="sm mut">When you request an outfit, it shows up here with its status.</p>
            <Link href="/browse" className="btn btn-p">Browse outfits</Link>
          </div>
        )}
        {data && !none && data.items.length === 0 && <p className="box mut ctr">Nothing in this tab.</p>}
        <div className="col" style={{ gap: 12 }}>
          {data?.items.map((b) => <RentalRow key={b.bookingId} booking={b} />)}
        </div>
        {tab === "history" && data && data.items.length > 0 && <p className="xs mut">Rental history is kept for your records.</p>}
      </div>
    </div>
  );
}
