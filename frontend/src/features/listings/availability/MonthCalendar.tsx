"use client";
// #299 month view: available, booked (from bookings), blocked by the provider (availability slots)
// and the range being chosen (#300). Days before today cannot be chosen.
import type { Availability } from "@/lib/api/listings";
import { dayKey } from "@/lib/format";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Props = {
  year: number;
  month: number;
  data: Availability | null;
  selection: { start: string; end: string } | null;
  onPick: (day: string) => void;
};

const inRange = (day: string, r: { startDate: string; endDate: string }) => r.startDate <= day && day <= r.endDate;

export function MonthCalendar({ year, month, data, selection, onPick }: Props) {
  const today = dayKey(new Date());
  const days = new Date(year, month + 1, 0).getDate();
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const monthName = new Date(year, month, 1).toLocaleString("en-GB", { month: "long" });

  return (
    <div className="cal bigcal">
      {WEEK.map((w) => (
        <b key={w}>{w}</b>
      ))}
      {Array.from({ length: lead }, (_, i) => (
        <span key={`b${i}`} aria-hidden style={{ border: 0, background: "transparent" }} />
      ))}
      {Array.from({ length: days }, (_, i) => {
        const key = dayKey(new Date(year, month, i + 1));
        const past = key < today;
        const booked = data?.bookings.some((b) => inRange(key, b));
        const blocked = data?.blocked.some((b) => inRange(key, b));
        const chosen = selection && selection.start <= key && key <= selection.end;
        const cls = past ? "x" : chosen ? "r" : booked ? "bk" : blocked ? "blk" : undefined;
        const state = past ? "past" : booked ? "booked" : blocked ? "blocked by you" : "available";
        return (
          <span key={key} className={cls}>
            <button type="button" disabled={past} aria-pressed={Boolean(chosen)} aria-label={`${i + 1} ${monthName}, ${state}`} onClick={() => onPick(key)}>
              {i + 1}
            </button>
          </span>
        );
      })}
    </div>
  );
}
