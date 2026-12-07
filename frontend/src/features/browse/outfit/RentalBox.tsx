// #125 rental price and size: one price for 3 days (D5) with the refundable deposit, and the one size
// the outfit comes in. The size chart and measurement fit note are not in Phase 1 data.
import { pkr } from "@/lib/format";

export function RentalBox({ price, deposit, size }: { price: number; deposit: number; size: string }) {
  return (
    <div className="box col" style={{ gap: 10 }}>
      <div className="row sp">
        <b>Rental price</b>
        <span className="xs mut">Deposit {pkr(deposit)}, refundable</span>
      </div>
      <div className="row" style={{ gap: 8 }}>
        <span className="chip on">3 days · {pkr(price)}</span>
      </div>
      <b>Size</b>
      <div className="row" style={{ gap: 8 }}>
        <span className="chip on">{size}</span>
      </div>
      <p className="xs mut">Only size {size} is available.</p>
    </div>
  );
}
