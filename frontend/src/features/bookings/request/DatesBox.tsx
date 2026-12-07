"use client";
// #177, #179 "1 · Rental dates": the customer picks a start day; the return day follows from 3, 5 or
// 7 days (DECISIONS 7 Dec 2026). Taken days show as booked; the range is checked again by the server.
import { useState } from "react";
import type { RentalDays } from "@/lib/api/bookings";
import type { DateRange } from "@/lib/api/listings";
import { addDays, dayKey, longDay } from "@/lib/format";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];
export const DAYS: RentalDays[] = [3, 5, 7];

type Props = {
  start: string;
  days: RentalDays;
  unavailable: DateRange[];
  clash: boolean;
  onStart: (day: string) => void;
  onDays: (days: RentalDays) => void;
};

export const isTaken = (day: string, unavailable: DateRange[]) => unavailable.some((r) => r.startDate <= day && day <= r.endDate);

export function DatesBox({ start, days, unavailable, clash, onStart, onDays }: Props) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const today = dayKey(now);
  const end = start ? addDays(start, days) : "";
  const count = new Date(ym.y, ym.m + 1, 0).getDate();
  const lead = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7;
  const atStart = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const move = (step: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + step) / 12), m: (m + step + 12) % 12 }));
  const monthName = new Date(ym.y, ym.m, 1).toLocaleString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="box">
      <div className="row sp">
        <b>1 · Rental dates</b>
        <span className="xs mut">Minimum 3 days</span>
      </div>
      <div className="g2" style={{ marginTop: 12, gap: 14 }}>
        <div className={`fld${clash ? " err" : ""}`}>
          <span>Rental start</span>
          <div className="in" aria-live="polite">{start ? longDay(start) : <span className="mut">Choose a day below</span>}</div>
        </div>
        <div className={`fld${clash ? " err" : ""}`}>
          <span>Return by</span>
          <div className="in">{end ? longDay(end) : <span className="mut">—</span>}</div>
        </div>
      </div>
      <div className="row sp" style={{ marginTop: 14 }}>
        <button type="button" className="ib" aria-label="Previous month" disabled={atStart} onClick={() => move(-1)} style={{ width: 28, height: 28 }}>‹</button>
        <b className="sm">{monthName}</b>
        <button type="button" className="ib" aria-label="Next month" onClick={() => move(1)} style={{ width: 28, height: 28 }}>›</button>
      </div>
      <div className="cal pick" style={{ marginTop: 8 }}>
        {WEEK.map((w, i) => <b key={i}>{w}</b>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} aria-hidden style={{ background: "transparent" }} />)}
        {Array.from({ length: count }, (_, i) => {
          const key = dayKey(new Date(ym.y, ym.m, i + 1));
          const past = key <= today;
          const taken = isTaken(key, unavailable);
          const edge = key === start || key === end;
          const inside = start && start < key && key < end;
          const cls = past ? "x" : edge ? "s" : inside ? "r" : taken ? "bk" : undefined;
          return (
            <span key={key} className={cls}>
              <button type="button" disabled={past || taken} aria-pressed={key === start}
                aria-label={`${i + 1} ${monthName}${past ? ", past" : taken ? ", booked" : ""}`} onClick={() => onStart(key)}>
                {i + 1}
              </button>
            </span>
          );
        })}
      </div>
      <div className="row" role="group" aria-label="Rental length" style={{ gap: 8, marginTop: 12 }}>
        {DAYS.map((d) => (
          <button key={d} type="button" className={d === days ? "chip on" : "chip"} aria-pressed={d === days} onClick={() => onDays(d)}>
            {d} days
          </button>
        ))}
      </div>
    </div>
  );
}
