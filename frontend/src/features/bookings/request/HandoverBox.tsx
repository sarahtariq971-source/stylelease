// #177, #178 "2 · Handover" (FR-047): pickup from the provider, or delivery to the customer's saved
// profile address (DECISIONS 7 Dec 2026; no map and no preferred time in Phase 1).
import Link from "next/link";
import type { HandoverOption } from "@/lib/api/auth";
import { pkr } from "@/lib/format";

type Props = {
  options: HandoverOption[];
  value: HandoverOption;
  providerName: string;
  city: string | null;
  deliveryFee: number | null;
  address: string | null;
  onChange: (value: HandoverOption) => void;
};

export function HandoverBox({ options, value, providerName, city, deliveryFee, address, onChange }: Props) {
  const place = city ? `${city} · ` : "";
  return (
    <div className="box col" style={{ gap: 12 }} role="radiogroup" aria-label="Handover">
      <b>2 · Handover</b>
      {options.includes("PICKUP") && (
        <label className={value === "PICKUP" ? "opt on" : "opt"}>
          <input type="radio" name="handover" checked={value === "PICKUP"} onChange={() => onChange("PICKUP")} />
          <div>
            <b className="sm">Pickup from {providerName}</b>
            <p className="xs mut">{place}exact address shared after payment</p>
          </div>
        </label>
      )}
      {options.includes("DELIVERY") && (
        <label className={value === "DELIVERY" ? "opt on" : "opt"}>
          <input type="radio" name="handover" checked={value === "DELIVERY"} onChange={() => onChange("DELIVERY")} />
          <div style={{ flex: 1 }}>
            <b className="sm">Delivery · {deliveryFee ? pkr(deliveryFee) : "Free"}</b>
            <p className="xs mut">Provider&apos;s own rider{city ? `, ${city}` : ""}</p>
            {value === "DELIVERY" && (
              <div className="fld" style={{ marginTop: 12 }}>
                <span>Delivery address</span>
                {address ? (
                  <div className="in">{address}</div>
                ) : (
                  <p className="alert a-er">Add your address in your profile before asking for delivery.</p>
                )}
                <Link href="/profile" className="xs">Change in profile</Link>
              </div>
            )}
          </div>
        </label>
      )}
    </div>
  );
}
