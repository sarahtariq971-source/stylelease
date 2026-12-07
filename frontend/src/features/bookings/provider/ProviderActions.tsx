"use client";
// Provider steps after acceptance (#308 to #311, #314 to #317): handover photos and "Mark as handed
// over" (#453), return photos and "Mark as returned", the before/after check (#310) with "All good,
// release deposit" (#454) or the damage report (#311, FR-050), and answers to a customer's report (#447).
import { useState } from "react";
import type { Booking } from "@/lib/api/bookings";
import { longDay, pkr } from "@/lib/format";
import { PhotoSet } from "../shared/ConditionPhotos";
import { PhotoUpload } from "../shared/PhotoUpload";
import { PROBLEMS } from "../shared/DamageDialogs";

export type ProviderAsk = "handover" | "returned" | "release" | "respond";
type Props = {
  booking: Booking;
  onChange: (b: Booking) => void;
  onAsk: (what: ProviderAsk) => void;
  onReport: (description: string, claim: number) => void;
};

function DamageForm({ deposit, onCancel, onSend }: { deposit: number; onCancel: () => void; onSend: (d: string, c: number) => void }) {
  const [what, setWhat] = useState(PROBLEMS[0]);
  const [text, setText] = useState("");
  const [claim, setClaim] = useState("");
  const amount = Number(claim.replace(/,/g, ""));
  const claimError = claim && (!Number.isInteger(amount) || amount < 0 || amount > deposit) ? `Up to ${pkr(deposit)}` : "";
  const textError = text && text.trim().length < 10 ? "Write at least 10 characters" : "";
  const ok = text.trim().length >= 10 && !claimError;
  return (
    <div className="col" style={{ gap: 12 }}>
      <b className="sm">Report damage</b>
      <div className="fld"><label htmlFor="dmg-what">What’s damaged?</label>
        <select id="dmg-what" className="in" value={what} onChange={(e) => setWhat(e.target.value)}>{PROBLEMS.map((p) => <option key={p}>{p}</option>)}</select></div>
      <div className={`fld${textError ? " err" : ""}`}><label htmlFor="dmg-text">Describe it</label>
        <textarea id="dmg-text" className="in" maxLength={1900} value={text} onChange={(e) => setText(e.target.value)} />
        {textError && <span className="msg">{textError}</span>}</div>
      <div className={`fld${claimError ? " err" : ""}`}><label htmlFor="dmg-claim">Amount to claim from deposit (PKR)</label>
        <input id="dmg-claim" className="in" inputMode="numeric" value={claim} onChange={(e) => setClaim(e.target.value)} />
        <span className={claimError ? "msg" : "xs mut"}>{claimError || `Up to ${pkr(deposit)}. An admin decides the final amount.`}</span></div>
      <div className="row end">
        <button type="button" className="btn btn-l" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-d" disabled={!ok} onClick={() => onSend(`${what}: ${text.trim()}`, amount || 0)}>Submit report</button>
      </div>
    </div>
  );
}

export function ProviderActions({ booking: b, onChange, onAsk, onReport }: Props) {
  const [reporting, setReporting] = useState(false);
  const d = b.damage;
  const deposit = b.payment?.depositAmount ?? b.amounts.deposit;
  switch (b.status) {
    case "PAYMENT_PENDING":
      return <p className="xs mut">The customer opened the payment page. The dates stay held for her.</p>;
    case "CONFIRMED":
      return <div className="col" style={{ gap: 12 }}>
        <b className="sm">Handover photos</b>
        {b.photos.length > 0 && <PhotoSet booking={b} type="BEFORE" />}
        <PhotoUpload booking={b} type="BEFORE" onSaved={onChange} />
        <p className="xs mut">Take at least 3 photos at handover: front, back, dupatta and a close-up. JPG/PNG, 8 MB each.</p>
        <div className="row end"><button type="button" className="btn btn-p" onClick={() => onAsk("handover")}>Mark as handed over</button></div>
      </div>;
    case "RENTAL_ACTIVE":
      return <div className="col" style={{ gap: 12 }}>
        <p className="sm">Out now · return by {longDay(b.endDate)}</p>
        <PhotoSet booking={b} type="BEFORE" />
        <PhotoSet booking={b} type="AFTER" empty="Add return photos when the outfit comes back." />
        <PhotoUpload booking={b} type="AFTER" onSaved={onChange} />
        {reporting ? (
          <DamageForm deposit={deposit} onCancel={() => setReporting(false)} onSend={onReport} />
        ) : (
          <div className="row end">
            <button type="button" className="btn btn-s" style={{ color: "var(--er)" }} onClick={() => setReporting(true)}>Report a problem</button>
            <button type="button" className="btn btn-p" onClick={() => onAsk("returned")}>Mark as returned</button>
          </div>
        )}
      </div>;
    case "RETURNED":
      return <div className="col" style={{ gap: 14 }}>
        <b className="sm">Compare before and after</b>
        <div className="cmp"><PhotoSet booking={b} type="BEFORE" /><PhotoSet booking={b} type="AFTER" /></div>
        {reporting ? (
          <DamageForm deposit={deposit} onCancel={() => setReporting(false)} onSend={onReport} />
        ) : (
          <div className="row end">
            <button type="button" className="btn btn-s" style={{ color: "var(--er)" }} onClick={() => setReporting(true)}>Report damage</button>
            <button type="button" className="btn btn-p" onClick={() => onAsk("release")}>All good, release deposit</button>
          </div>
        )}
      </div>;
    case "DAMAGE_REPORTED":
    case "DISPUTE_UNDER_REVIEW":
      return <div className="col" style={{ gap: 12 }}>
        {d && <div className="alert a-er"><span><b>{d.reportedByProvider ? "Your report" : "Customer’s report"}:</b> “{d.description}”{d.claimAmount ? ` Claim: ${pkr(d.claimAmount)}.` : ""}</span></div>}
        {d?.response && <div className="alert a-go"><span><b>{d.reportedByProvider ? "Customer’s response" : "Your response"}:</b> “{d.response}”</span></div>}
        <div className="cmp"><PhotoSet booking={b} type="BEFORE" /><PhotoSet booking={b} type="AFTER" /></div>
        {b.status === "DAMAGE_REPORTED" && d && !d.reportedByProvider
          ? <div className="row end"><button type="button" className="btn btn-s" onClick={() => onAsk("respond")}>Respond to the report</button></div>
          : <p className="xs mut">{b.status === "DAMAGE_REPORTED" ? "Waiting for the customer’s response." : "An admin is reviewing both sides."} The deposit stays held.</p>}
      </div>;
    default:
      return null;
  }
}
