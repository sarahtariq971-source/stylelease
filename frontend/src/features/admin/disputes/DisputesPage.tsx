"use client";
// #353 to #358 Disputes (FR-051, FR-064, UC-09, figure 5.5.10 viewReportedIssues → fetchReports):
// open and resolved tabs; an empty open list is "No reported issues" (#355).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { disputesApi, type DisputeRow } from "@/lib/api/disputes";
import { bookingCode, pkr } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { BOOKING_BADGE } from "@/features/bookings/status";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

const short = (name: string) => {
  const parts = name.split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : name;
};

export function DisputesPage() {
  const router = useRouter();
  const resolved = useSearchParams().get("tab") === "resolved";
  const [rows, setRows] = useState<DisputeRow[] | null>(null);
  const [counts, setCounts] = useState<{ open: number; resolved: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([disputesApi.list(false), disputesApi.list(true)]).then(([open, done]) => {
      setCounts({ open: open.length, resolved: done.length });
      setRows(resolved ? done : open);
    }, (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [resolved]);

  return (
    <div className="pad col" style={{ gap: 20 }}>
      <h1 className="h1">Disputes</h1>
      <div className="tabs" role="tablist" aria-label="Disputes">
        {[["open", "Open"], ["resolved", "Resolved"]].map(([id, label]) => (
          <span key={id} className={(id === "resolved") === resolved ? "on" : undefined}>
            <button type="button" role="tab" aria-selected={(id === "resolved") === resolved}
              onClick={() => router.replace(`/admin/disputes?tab=${id}`)}>
              {label}{counts ? ` (${counts[id as "open" | "resolved"]})` : ""}
            </button>
          </span>
        ))}
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {rows === null && !error && <div className="sk" style={{ width: "50%" }} />}
      {rows?.length === 0 && (
        <div className="box empty">
          <div className="ei"><span style={{ transform: "rotate(-45deg)" }}>✓</span></div>
          <h2 className="h2">{resolved ? "No resolved disputes yet" : "No reported issues"}</h2>
          <p className="sm mut">{resolved ? "Decisions you make show up here." : "Damage reports from customers and providers show up here."}</p>
        </div>
      )}
      <div className="col" style={{ gap: 12 }}>
        {rows?.map((r) => {
          const badge = r.status === "RESOLVED" ? { label: "Resolved", cls: "b-ok" } : BOOKING_BADGE[r.bookingStatus];
          return (
            <div key={r.damageId} className="dc">
              <ListingPhoto url={r.coverUrl ?? undefined} style={{ width: "100%" }} />
              <div>
                <b>{r.outfit}</b>
                <div className="xs mut">{bookingCode(r.bookingId)} · {short(r.customerName)} ↔ {r.providerName}</div>
                <div className="sm">{r.reportedByProvider ? "Provider" : "Customer"}: {r.description.length > 90 ? `${r.description.slice(0, 90)}…` : r.description}</div>
              </div>
              <div className="col" style={{ gap: 6, alignItems: "flex-start" }}>
                <span className={`bdg ${badge.cls}`}>{badge.label}</span>
                <span className="xs mut">{r.status === "RESOLVED" ? `${pkr(r.providerAmount ?? 0)} to provider` : r.claimAmount ? `Claim ${pkr(r.claimAmount)}` : `Deposit ${pkr(r.deposit)}`}</span>
              </div>
              <Link href={`/admin/disputes/${r.damageId}`} className={`btn btn-sm ${r.bookingStatus === "DAMAGE_REPORTED" ? "btn-p" : "btn-s"}`}>
                {r.status === "RESOLVED" ? "View" : r.bookingStatus === "DAMAGE_REPORTED" ? "Review" : "Continue"}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
