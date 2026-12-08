// #319 panels: the four stat tiles, bookings per week with status counts, the action queue and
// recent activity. The board's "sample data" tag is left out because the numbers are real.
import Link from "next/link";
import type { Dashboard } from "@/lib/api/adminDashboard";

const STATUS_CLS: Record<string, string> = {
  Pending: "b-wa", Confirmed: "b-ok", Active: "b-fe", Completed: "b-ok", Disputed: "b-er", Cancelled: "b-mu",
};

// Stored times are UTC: "10:42" for today, "7 Dec" before that.
export function when(utc: string) {
  const d = new Date(`${utc}Z`);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

export function StatTiles({ d }: { d: Dashboard }) {
  const review = d.flaggedListings + d.openDisputes;
  return (
    <div className="g4">
      <div className="stat"><span className="xs mut caps">Users</span><div className="v">{d.users.toLocaleString("en-US")}</div>
        <span className="xs mut">{plural(d.customers, "customer")} · {plural(d.providers, "provider")} · {plural(d.admins, "admin")}</span></div>
      <div className="stat"><span className="xs mut caps">Active listings</span><div className="v">{d.activeListings.toLocaleString("en-US")}</div>
        <span className="xs mut">+{d.newListings} in {d.days} days</span></div>
      <div className="stat"><span className="xs mut caps">Bookings ({d.days} days)</span><div className="v">{d.bookings.toLocaleString("en-US")}</div>
        <span className="xs mut">{d.completed} completed · {d.disputed} disputed</span></div>
      <div className="stat" style={review ? { borderColor: "var(--red)" } : undefined}><span className="xs mut caps">Needs review</span>
        <div className="v" style={review ? { color: "var(--redi)" } : undefined}>{review}</div>
        <span className="xs mut">{plural(d.flaggedListings, "flagged listing")} · {plural(d.openDisputes, "dispute")}</span></div>
    </div>
  );
}

export function WeeklyBookings({ d }: { d: Dashboard }) {
  const top = Math.max(1, ...d.weeks.map((w) => w.count));
  return (
    <section className="box" style={{ flex: "2 1 640px", minWidth: 0 }}>
      <h2 className="h3">Bookings per week</h2>
      <div className="bars" style={{ marginTop: 16 }} role="img"
        aria-label={`Booking requests in the last eight weeks: ${d.weeks.map((w) => w.count).join(", ")}`}>
        {d.weeks.map((w, i) => (
          <div key={w.label} className={i === d.weeks.length - 1 ? "cur" : undefined}>
            <b>{w.count}</b><i style={{ height: `${Math.round((w.count / top) * 85)}%` }} /><span className="mut">{w.label}</span>
          </div>
        ))}
      </div>
      <div className="row" style={{ gap: 10, marginTop: 16 }}>
        {Object.entries(d.statusCounts).map(([k, n]) => <span key={k} className={`bdg ${STATUS_CLS[k]}`}>{k} {n}</span>)}
      </div>
    </section>
  );
}

export function ActionQueue({ d }: { d: Dashboard }) {
  return (
    <section className="box col" style={{ gap: 4, flex: "1 1 320px", minWidth: 0 }}>
      <h2 className="h3">Action queue</h2>
      {d.queue.length === 0 && <p className="sm mut">Nothing needs review right now.</p>}
      {d.queue.map((q, i) => (
        <Link key={i} href={q.href} className="lg" style={{ textDecoration: "none", color: "var(--ink)", ...(i === d.queue.length - 1 ? { border: 0 } : {}) }}>
          <span className={`bdg ${q.kind === "Flagged" ? "b-wa" : "b-er"}`} style={{ alignSelf: "start", justifySelf: "start" }}>{q.kind}</span>
          <span>{q.text}</span>
        </Link>
      ))}
    </section>
  );
}

export function RecentActivity({ d }: { d: Dashboard }) {
  return (
    <section className="box">
      <div className="row sp">
        <h2 className="h3">Recent platform activity</h2>
        <Link href="/admin/reports?type=activity" className="btn btn-l xs">Full activity log</Link>
      </div>
      {d.activity.length === 0 && <p className="sm mut" style={{ marginTop: 10 }}>No activity in this period.</p>}
      {d.activity.map((a, i) => (
        <div key={i} className="lg"><span className="xs mut">{when(a.at)}</span><span>{a.text}</span></div>
      ))}
    </section>
  );
}
