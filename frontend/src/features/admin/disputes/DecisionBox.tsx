"use client";
// #360 "Your decision" (figure 5.5.10 resolveDispute(report, action), D12): the provider's share of
// the held deposit and the refund always add up to it; the reason goes to both sides. Dialog #459.
// "Need more information" is left out (no state for it in figure 5.6).
import { useState } from "react";
import { pkr } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";

type Props = { code: string; deposit: number; claim: number; customer: string; provider: string; onResolve: (amount: number, reason: string) => void };

export function DecisionBox({ code, deposit, claim, customer, provider, onResolve }: Props) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [asking, setAsking] = useState(false);
  const value = Number(amount.replace(/,/g, ""));
  const amountError = amount && (!Number.isInteger(value) || value < 0 || value > deposit) ? `From 0 to ${pkr(deposit)}` : "";
  const ready = amount !== "" && !amountError && reason.trim().length >= 5;
  const refund = amount !== "" && !amountError ? deposit - value : deposit;

  return (
    <div className="card card-pr col" style={{ gap: 16 }}>
      <h2 className="h3">Your decision</h2>
      <div className="row" role="group" aria-label="Quick decision" style={{ gap: 8 }}>
        <button type="button" className="chip" disabled={!claim} onClick={() => setAmount(String(claim))}>Damage confirmed</button>
        <button type="button" className="chip" onClick={() => setAmount("0")}>No damage · full refund</button>
      </div>
      <div className="g2" style={{ gap: 14 }}>
        <Field label="Amount to provider (PKR)" inputMode="numeric" value={amount} error={amountError || undefined}
          help={amountError ? undefined : `Max ${pkr(deposit)} (the deposit)`} onChange={(e) => setAmount(e.target.value)} />
        <div className="fld"><span>Refund to customer (PKR)</span><div className="in" aria-live="polite">{refund.toLocaleString("en-US")}</div></div>
      </div>
      <div className="fld">
        <label htmlFor="reason">Reason (sent to both)</label>
        <textarea id="reason" className="in" maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} />
        {reason && reason.trim().length < 5 && <span className="msg">Write at least 5 characters</span>}
      </div>
      <div className="row end">
        <button type="button" className={`btn ${ready ? "btn-p" : "btn-x"}`} disabled={!ready} onClick={() => setAsking(true)}>Resolve dispute</button>
      </div>
      {asking && (
        <Dialog title={`Resolve dispute ${code}?`} cancelLabel="Back" confirmLabel="Resolve" onCancel={() => setAsking(false)}
          text={`${pkr(value)} to ${provider}, ${pkr(refund)} refunded to ${customer}. This can’t be undone.`}
          onConfirm={() => (setAsking(false), onResolve(value, reason.trim()))} />
      )}
    </div>
  );
}
