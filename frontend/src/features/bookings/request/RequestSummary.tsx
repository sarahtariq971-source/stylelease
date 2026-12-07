// #177 right-hand card: the outfit, rent for the chosen days, delivery, deposit and the total due
// after acceptance (whole rupees, worked out the same way as the server), and the send button.
import { useState } from "react";
import type { OutfitDetail } from "@/lib/api/outfits";
import { pkr, rentFor } from "@/lib/format";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

type Props = { outfit: OutfitDetail; days: number; delivery: boolean; ready: boolean; busy: boolean; onSend: () => void };

export function RequestSummary({ outfit, days, delivery, ready, busy, onSend }: Props) {
  const [agreed, setAgreed] = useState(false);
  const rent = rentFor(outfit.rentalPrice, days);
  const fee = delivery ? outfit.deliveryFee ?? 0 : 0;
  const canSend = ready && agreed && !busy;

  return (
    <aside className="card card-pr col" style={{ gap: 14 }}>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <ListingPhoto url={outfit.images[0]?.url} style={{ width: 80, padding: 0, flex: "none" }} small />
        <div>
          <b>{outfit.name}</b>
          <div className="xs mut">Size {outfit.size} · {outfit.provider.name}</div>
        </div>
      </div>
      <div className="hr" />
      <dl className="kv">
        <dt>Rent · {days} days</dt>
        <dd>{pkr(rent)}</dd>
        <dt>Delivery</dt>
        <dd>{delivery ? (fee ? pkr(fee) : "Free") : "Free (pickup)"}</dd>
        <dt>Refundable deposit</dt>
        <dd>{pkr(outfit.securityDeposit)}</dd>
      </dl>
      <div className="hr" />
      <div className="row sp">
        <b>Due after acceptance</b>
        <b className="price">{pkr(rent + fee + outfit.securityDeposit)}</b>
      </div>
      <p className="xs mut">You pay only if the provider accepts. Deposit returns after a clean return.</p>
      <SubmitButton type="button" busy={busy} busyLabel="Checking dates…" disabled={!canSend}
        className={`btn btn-w ${canSend || busy ? "btn-p" : "btn-x"}`} onClick={onSend}>
        Send rental request
      </SubmitButton>
      <label className="chk xs">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        I accept the deposit and damage rules
      </label>
    </aside>
  );
}
