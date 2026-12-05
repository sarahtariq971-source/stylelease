"use client";
// Landing hero runway (#75): a full-width row of outfit photos, largest in the middle, smaller and
// softer towards the edges. It moves on by itself every few seconds (paused on hover and focus,
// off with reduced motion). No labels, prices or try-on: Phase 1 shows styles, not listings.
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LookPhoto } from "@/components/ui/LookPhoto";
import { RUNWAY } from "@/lib/looks";

// Offset from the middle photo, its width and how soft it is; "far" slots are hidden on mobile.
const SLOTS = [
  { at: -6, width: 72, blur: 2.5, opacity: 0.4, cls: "far" },
  { at: -5, width: 84, blur: 2.5, opacity: 0.45, cls: "far" },
  { at: -4, width: 96, blur: 2, opacity: 0.55, cls: "far" },
  { at: -3, width: 120, blur: 1.5, opacity: 0.7, cls: "far" },
  { at: -2, width: 150, blur: 1, opacity: 0.8, cls: "near" },
  { at: -1, width: 200, blur: 0, opacity: 0.92, cls: "near" },
  { at: 0, width: 300, blur: 0, opacity: 1, cls: "mid" },
  { at: 1, width: 200, blur: 0, opacity: 0.92, cls: "near" },
  { at: 2, width: 150, blur: 1, opacity: 0.8, cls: "near" },
  { at: 3, width: 120, blur: 1.5, opacity: 0.7, cls: "far" },
  { at: 4, width: 96, blur: 2, opacity: 0.55, cls: "far" },
  { at: 5, width: 84, blur: 2.5, opacity: 0.45, cls: "far" },
  { at: 6, width: 72, blur: 2.5, opacity: 0.4, cls: "far" },
];
const STEP_MS = 4000;

type Action = { href: string; label: string };

export function LookRunway({ primary, secondary }: { primary: Action; secondary: Action }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = RUNWAY.length;
  const wrap = (i: number) => ((i % count) + count) % count;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setCurrent((c) => (c + 1) % count), STEP_MS);
    return () => window.clearInterval(id);
  }, [paused, count]);

  return (
    <div
      style={{ position: "relative", marginTop: 28 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="jaali" style={{ opacity: 0.3 }} />
      <div className="rw" aria-label="Outfit styles" role="group">
        {SLOTS.map((s) => {
          const i = wrap(current + s.at);
          return (
            <button
              key={s.at}
              type="button"
              className={s.cls}
              aria-label={s.at === 0 ? RUNWAY[i].alt : `Show: ${RUNWAY[i].alt}`}
              tabIndex={s.at === 0 ? -1 : 0}
              onClick={() => setCurrent(i)}
              style={{ width: s.width, filter: s.blur ? `blur(${s.blur}px)` : "none", opacity: s.opacity }}
            >
              <LookPhoto look={RUNWAY[i]} sizes={`${s.width * 1.5}px`} priority={Math.abs(s.at) < 2} style={{ aspectRatio: "3/4.3" }} />
            </button>
          );
        })}
      </div>
      <div className="row" style={{ justifyContent: "center", gap: 14, marginTop: 20, flexWrap: "nowrap" }}>
        <button type="button" className="ib" aria-label="Previous outfit" onClick={() => setCurrent(wrap(current - 1))}>
          <ChevronLeft size={20} strokeWidth={1.5} />
        </button>
        <Link href={primary.href} className="btn btn-p">
          {primary.label}
        </Link>
        <Link href={secondary.href} className="btn btn-s hide-m">
          {secondary.label}
        </Link>
        <button type="button" className="ib" aria-label="Next outfit" onClick={() => setCurrent(wrap(current + 1))}>
          <ChevronRight size={20} strokeWidth={1.5} />
        </button>
      </div>
      <div className="row only-m" style={{ justifyContent: "center", marginTop: 10 }}>
        <Link href={secondary.href} className="btn btn-s">
          {secondary.label}
        </Link>
      </div>
    </div>
  );
}
