// #261 "This week" (Monday to Sunday: gold where a return is due, red while an outfit is out, today
// in dark red) and the latest review of the provider's outfits.
import type { Review } from "@/lib/api/outfits";
import type { WeekDay } from "@/lib/api/providerDashboard";
import { dayKey, parseDay } from "@/lib/format";
import { Stars } from "@/components/ui/Stars";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

function cell(d: WeekDay, today: string) {
  if (d.day === today) return "s";
  if (d.returnDue) return "bk";
  return d.out ? "r" : undefined;
}

function label(d: WeekDay) {
  const words = [d.returnDue && "return due", d.out && "rental out"].filter(Boolean).join(", ");
  return `${parseDay(d.day).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${words ? `: ${words}` : ""}`;
}

export function WeekBox({ week, review }: { week: WeekDay[]; review: Review | null }) {
  const today = dayKey(new Date());
  return (
    <section className="box col" style={{ gap: 10 }}>
      <h2 className="h3">This week</h2>
      <div className="cal">
        {LETTERS.map((l, i) => <b key={i} aria-hidden>{l}</b>)}
        {week.map((d) => (
          <span key={d.day} className={cell(d, today)} aria-label={label(d)} title={label(d)}>{parseDay(d.day).getDate()}</span>
        ))}
      </div>
      <p className="xs mut"><span className="bdg b-go">Gold</span> return due · <span className="bdg b-new">Red</span> rentals out</p>
      <div className="hr" />
      <b className="sm">Latest review</b>
      {review ? (
        <>
          <span aria-label={`${review.rating} out of 5`}><Stars value={review.rating} /></span>
          <p className="sm">&ldquo;{review.comment}&rdquo;</p>
          <span className="xs mut">{review.reviewer} · {review.outfit ?? "Untitled outfit"}</span>
        </>
      ) : (
        <p className="sm mut">No reviews yet. Customers can review an outfit after returning it.</p>
      )}
    </section>
  );
}
