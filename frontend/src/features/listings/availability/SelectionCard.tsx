// #300 blocking dates: the chosen range with "Block these dates", or a blocked range with
// "Unblock these dates". The board's private reason field is left out: the ERD has no column for it.
import { daysLabel } from "@/lib/format";

type Props = { start: string; end: string; blocked: boolean; busy: boolean; onAction: () => void; onClear: () => void };

export function SelectionCard({ start, end, blocked, busy, onAction, onClear }: Props) {
  return (
    <div className="card card-pr col" style={{ gap: 12 }}>
      <b>
        {daysLabel(start, end)} {blocked ? "blocked" : "selected"}
      </b>
      <p className="sm mut">
        {blocked ? "Customers can’t request these dates. Unblock them to make them available again." : "Choose another day to make the range longer."}
      </p>
      <div className="row">
        <button type="button" className="btn btn-p btn-sm" disabled={busy} onClick={onAction}>
          {blocked ? "Unblock these dates" : "Block these dates"}
        </button>
        <button type="button" className="btn btn-l xs" onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  );
}
