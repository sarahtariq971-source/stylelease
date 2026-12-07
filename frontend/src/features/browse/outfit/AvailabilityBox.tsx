"use client";
// #127 availability: the month with booked and provider-blocked days struck through as "Booked",
// so a customer sees at once which dates are taken. Choosing dates comes with F10 (DECISIONS 6 Dec 2026).
import { useState } from "react";
import type { DateRange } from "@/lib/api/listings";
import { dayKey } from "@/lib/format";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

export function AvailabilityBox({ unavailable }: { unavailable: DateRange[] }) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const today = dayKey(now);
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const lead = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7;
  const first = new Date(ym.y, ym.m, 1);
  const atStart = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const move = (step: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + step) / 12), m: (m + step + 12) % 12 }));

  return (
    <div className="box">
      <div className="row sp" style={{ marginBottom: 10 }}>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="ib" aria-label="Previous month" disabled={atStart} onClick={() => move(-1)}
            style={{ width: 28, height: 28 }}>‹</button>
          <b>Availability · {first.toLocaleString("en-GB", { month: "long" })}{ym.y !== now.getFullYear() ? ` ${ym.y}` : ""}</b>
          <button type="button" className="ib" aria-label="Next month" onClick={() => move(1)} style={{ width: 28, height: 28 }}>›</button>
        </div>
        <span className="bdg b-go">Booked</span>
      </div>
      <div className="cal" role="grid" aria-label="Availability">
        {WEEK.map((w, i) => (
          <b key={i}>{w}</b>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`b${i}`} aria-hidden style={{ background: "transparent" }} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const key = dayKey(new Date(ym.y, ym.m, i + 1));
          const past = key < today;
          const taken = unavailable.some((r) => r.startDate <= key && key <= r.endDate);
          return (
            <span key={key} className={past ? "x" : taken ? "bk" : undefined}
              aria-label={`${i + 1}: ${past ? "past" : taken ? "booked" : "available"}`}>
              {i + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}
