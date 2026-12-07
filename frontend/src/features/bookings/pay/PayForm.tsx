"use client";
// #187 card and #188 mobile wallet (D1 test gateway). Numbers go only to the gateway step and are
// never kept (SRDS 4.2 item 7); the sandbox tag shows the numbers that work in test mode.
import type { Charge, PaymentMethod } from "@/lib/api/bookings";
import { Field } from "@/components/ui/Field";

export type PayValues = { method: PaymentMethod; card: string; expiry: string; cvc: string; name: string; wallet: string };

type Props = { values: PayValues; errors: Record<string, string>; onChange: (v: Partial<PayValues>) => void };

export const TEST = { CARD: "4242 4242 4242 4242", WALLET: "0300 1234567" };

export function toCharge(v: PayValues): Charge {
  return v.method === "CARD" ? { method: "CARD", number: v.card, expiry: v.expiry, cvc: v.cvc } : { method: "WALLET", number: v.wallet };
}

export function payErrors(v: PayValues): Record<string, string> {
  const e: Record<string, string> = {};
  if (v.method === "CARD") {
    if (v.card.replace(/\s/g, "").length < 12) e.card = "Enter the card number";
    if (!/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/.test(v.expiry)) e.expiry = "Use MM / YY";
    if (!/^\d{3,4}$/.test(v.cvc)) e.cvc = "3 or 4 digits";
    if (v.name.trim().length < 2) e.name = "Enter the name on the card";
  } else if (v.wallet.replace(/\s/g, "").length !== 11) e.wallet = "Enter the 11-digit wallet number";
  return e;
}

export function PayForm({ values: v, errors, onChange }: Props) {
  const option = (m: PaymentMethod, label: string, brands: string) => (
    <label className={v.method === m ? "pm on" : "pm"}>
      <input type="radio" name="method" checked={v.method === m} onChange={() => onChange({ method: m })} />
      <b className="sm" style={{ flex: 1 }}>{label}</b>
      <span className="xs mut">{brands}</span>
    </label>
  );
  return (
    <>
      <div className="box col" style={{ gap: 12 }}>
        <b>Payment method</b>
        {option("CARD", "Debit or credit card", "Visa · Mastercard")}
        {option("WALLET", "Mobile wallet", "JazzCash · Easypaisa")}
        {v.method === "CARD" ? (
          <>
            <Field label="Card number" inputMode="numeric" autoComplete="off" maxLength={23} value={v.card} error={errors.card}
              onChange={(e) => onChange({ card: e.target.value })} />
            <div className="g2" style={{ gap: 14 }}>
              <Field label="Expiry" placeholder="MM / YY" autoComplete="off" maxLength={7} value={v.expiry} error={errors.expiry}
                onChange={(e) => onChange({ expiry: e.target.value })} />
              <Field label="CVC" type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={v.cvc} error={errors.cvc}
                onChange={(e) => onChange({ cvc: e.target.value })} />
            </div>
            <Field label="Name on card" autoComplete="off" value={v.name} error={errors.name} onChange={(e) => onChange({ name: e.target.value })} />
            <p className="xs mut">Card details go straight to the payment gateway. StyleLease never stores them.</p>
          </>
        ) : (
          <>
            <Field label="Wallet mobile number" inputMode="numeric" autoComplete="off" maxLength={13} value={v.wallet} error={errors.wallet}
              onChange={(e) => onChange({ wallet: e.target.value })} help="In live mode you would approve the payment on your phone." />
          </>
        )}
      </div>
      <span className="bdg" style={{ background: "var(--ink)", color: "#fff", alignSelf: "flex-start", letterSpacing: ".08em" }}>
        SANDBOX: USE TEST {v.method === "CARD" ? `CARD ${TEST.CARD}` : `WALLET ${TEST.WALLET}`}
      </span>
    </>
  );
}
