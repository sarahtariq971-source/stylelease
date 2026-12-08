"use client";
// #261 to #266 Clothing provider dashboard (F17, FR-044, FR-048, figure 5.6 "Clothing Provider
// Dashboard"): overview tiles, "Needs your action" with accept and reject in place, this week, latest
// review and a flagged-listing notice; new provider (#262) and loading (#263). The board's search box
// is left out (no requirement for it; My listings and Requests have their own).
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking } from "@/lib/api/bookings";
import { providerDashboardApi, type ProviderDashboard } from "@/lib/api/providerDashboard";
import { useAuth } from "@/lib/auth/useAuth";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { Bell } from "@/features/notifications/Bell";
import { AnswerDialog, type Answer } from "../provider/AnswerDialog";
import { ActionList } from "./ActionList";
import { GetStarted } from "./GetStarted";
import { StatTiles } from "./StatTiles";
import { WeekBox } from "./WeekBox";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export function ProviderDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<ProviderDashboard | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState<{ kind: Answer; booking: Booking } | null>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(() => {
    providerDashboardApi.get().then((d) => (setData(d), setError("")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, []);
  useEffect(load, [load]);

  async function answer() {
    if (!asking) return;
    const { kind, booking } = asking;
    const who = booking.customer.shortName;
    setAsking(null);
    try {
      if (kind === "accept") await bookingsApi.accept(booking.bookingId);
      else await bookingsApi.reject(booking.bookingId, reason);
      toast.show(kind === "accept"
        ? { kind: "ok", title: "Request accepted", text: `${who} can now pay rent and deposit.` }
        : { kind: "ok", title: "Request rejected", text: `${who} was told. Nothing was charged.` });
      setReason("");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: kind === "accept" ? "Couldn’t accept" : "Couldn’t reject", text: err.message });
    }
    load();
  }

  if (!user) return null;
  const name = user.boutiqueName || user.name.split(" ")[0];
  return (
    <>
      <div className="topb" style={{ justifyContent: "flex-end" }}>
        <div className="row">
          <span className="hide-m"><Bell /></span>
          <Link href="/provider/listings/new" className="btn btn-p btn-sm">+ Add listing</Link>
        </div>
      </div>
      <div className="pad col" style={{ gap: 24 }}>
        <div>
          <span className="kick">Clothing provider</span>
          <h1 className="h1" style={{ marginTop: 6 }}>
            {data?.isNew ? `Welcome to StyleLease, ${user.name.split(" ")[0]}` : `${greeting()}, ${name}`}
          </h1>
        </div>
        {error && <Alert kind="er">{error} <button type="button" className="btn btn-l xs" onClick={load}>Try again</button></Alert>}
        {data === null && !error && (
          <>
            <div className="g4">{[0, 1, 2, 3].map((i) => <div key={i} className="stat col" style={{ gap: 10 }}><div className="sk" style={{ width: "60%" }} /><div className="sk" style={{ height: 30, width: "40%" }} /></div>)}</div>
            <div className="box col" style={{ gap: 10 }}><div className="sk" /><div className="sk" style={{ width: "80%" }} /><div className="sk" style={{ width: "50%" }} /></div>
          </>
        )}
        {data?.isNew && <GetStarted hasPickupAddress={data.hasPickupAddress} />}
        {data && !data.isNew && (
          <>
            <StatTiles data={data} />
            <div className="pd-g">
              <ActionList items={data.actions} onAnswer={(kind, booking) => setAsking({ kind, booking })} />
              <WeekBox week={data.week} review={data.latestReview} />
            </div>
            {data.flagged.map((l) => (
              <Alert key={l.listingId} kind="er">
                &ldquo;{l.name ?? "Untitled outfit"}&rdquo; was reported and is hidden while an admin reviews it.{" "}
                <Link href="/provider/listings">See listing</Link>
              </Alert>
            ))}
          </>
        )}
      </div>
      {asking && (
        <AnswerDialog kind={asking.kind} booking={asking.booking} reason={reason} onReason={setReason}
          onCancel={() => setAsking(null)} onConfirm={answer} />
      )}
    </>
  );
}
