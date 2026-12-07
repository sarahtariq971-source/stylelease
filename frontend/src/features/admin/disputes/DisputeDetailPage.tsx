"use client";
// #359 to #366 Dispute review (FR-051, FR-064, UC-09, figure 5.5.10): before and after condition
// photos side by side (figure 5.7 "compare photos"), both sides' statements, the decision (#360,
// dialog #459, toast #424) and a short timeline. Times other than dates are not stored (D9).
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { disputesApi, type Dispute } from "@/lib/api/disputes";
import { bookingCode, daysLabel, pkr } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { PhotoSet } from "@/features/bookings/shared/ConditionPhotos";
import { disputeCode } from "@/features/bookings/shared/DamageDialogs";
import { DecisionBox } from "./DecisionBox";

export function DisputeDetailPage({ id }: { id: number }) {
  const toast = useToast();
  const [d, setD] = useState<Dispute | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    disputesApi.get(id).then(setD, (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [id]);
  useEffect(load, [load]);

  async function resolve(amount: number, reason: string) {
    try {
      setD(await disputesApi.resolve(id, amount, reason));
      toast.show({ kind: "ok", title: "Dispute resolved", text: `${pkr(amount)} to provider, ${pkr((d?.deposit ?? 0) - amount)} refunded.` });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Action failed", text: err.message });
      load();
    }
  }

  if (error) return <div className="pad"><Alert kind="er">{error}</Alert></div>;
  if (!d) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  const b = d.booking;
  const damage = b.damage!;
  const open = d.status === "REPORTED";
  const reporter = d.reportedByProvider ? `Provider · ${d.providerName}` : `Customer · ${d.customerName}`;
  const other = d.reportedByProvider ? `Customer · ${d.customerName}` : `Provider · ${d.providerName}`;

  return (
    <div className="pad col" style={{ gap: 20 }}>
      <Link href="/admin/disputes" className="btn btn-l" style={{ alignSelf: "flex-start" }}>← Disputes</Link>
      <div className="row sp">
        <div>
          <span className="kick">Dispute {disputeCode(d.damageId)} · Booking {bookingCode(d.bookingId)}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>Damage claim on {d.outfit}</h1>
          <p className="sm mut">{d.customerName} (customer) ↔ {d.providerName} (provider) · rented {daysLabel(b.startDate, b.endDate)} · deposit {pkr(d.deposit)} {open ? "on hold" : "settled"}</p>
        </div>
        <span className={`bdg ${open ? "b-wa" : "b-ok"}`} style={{ fontSize: 14, padding: "8px 14px" }}>{open ? "Under review" : "Resolved"}</span>
      </div>
      <div className="box col" style={{ gap: 14 }}>
        <div className="row sp"><h2 className="h3">Condition photos</h2><span className="xs mut">Stored for dispute protection</span></div>
        <div className="cmp"><PhotoSet booking={b} type="BEFORE" /><PhotoSet booking={b} type="AFTER" /></div>
      </div>
      <div className="cmp">
        <div className="box col" style={{ gap: 8 }}>
          <span className="bdg b-go" style={{ alignSelf: "flex-start" }}>{reporter}</span>
          <p className="sm">“{damage.description}”</p>
          {d.claimAmount > 0 && <span className="xs mut">Claim: {pkr(d.claimAmount)}</span>}
        </div>
        <div className="box col" style={{ gap: 8 }}>
          <span className="bdg b-new" style={{ alignSelf: "flex-start" }}>{other}</span>
          <p className="sm">{damage.response ? `“${damage.response}”` : "Hasn’t responded yet."}</p>
        </div>
      </div>
      {open ? (
        <DecisionBox code={disputeCode(d.damageId)} deposit={d.deposit} claim={d.claimAmount} customer={d.customerName}
          provider={d.providerName} onResolve={resolve} />
      ) : (
        <Alert kind="ok"><b>Decision:</b> {damage.resolution} {pkr(d.providerAmount ?? 0)} to the provider, {pkr(d.deposit - (d.providerAmount ?? 0))} refunded to the customer.</Alert>
      )}
      <div className="box">
        <b>Dispute timeline</b>
        <div className="tl" style={{ marginTop: 14 }}>
          {[`Handover photos uploaded (${b.photos.filter((p) => p.type === "BEFORE").length})`, "Rental started",
            `Damage reported by ${d.reportedByProvider ? "provider" : "customer"}`, open ? "Admin review in progress" : "Resolved, deposit settled"].map((step, i, all) => (
            <div key={step} className={`st ${i < all.length - 1 || !open ? "dn" : "cu"}`}><span className="dm" /><div><span className="sm">{step}</span></div></div>
          ))}
        </div>
      </div>
    </div>
  );
}
