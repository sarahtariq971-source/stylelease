"use client";
// #319 to #324 Platform overview (F18, FR-061, FR-062, UC-09 steps 1 and 2): period selector,
// loading (#320) and "stats failed" with Retry (#321). The board's global search box is left out:
// each admin page has its own search.
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminDashboardApi, type Dashboard, type Period } from "@/lib/api/adminDashboard";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/lib/auth/useAuth";
import { ActionQueue, RecentActivity, StatTiles, WeeklyBookings } from "./DashboardPanels";

export function DashboardPage() {
  const { user } = useAuth();
  const [days, setDays] = useState<Period>(30);
  const [attempt, setAttempt] = useState(0);
  // The answer remembers the period and attempt it is for, so a change shows the skeleton (#320) at once.
  const key = `${days}|${attempt}`;
  const [result, setResult] = useState<{ key: string; data?: Dashboard; failed?: boolean } | null>(null);
  const data = result?.key === key ? result.data ?? null : null;
  const failed = result?.key === key && Boolean(result.failed);
  const load = () => setAttempt((n) => n + 1);

  useEffect(() => {
    adminDashboardApi.get(days).then((d) => setResult({ key, data: d }), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setResult({ key, failed: true });
    });
  }, [days, key]);

  return (
    <>
      <div className="topb" style={{ justifyContent: "flex-end" }}>
        <div className="row">
          <select className="in" style={{ width: "auto", minHeight: 40 }} aria-label="Period" value={days}
            onChange={(e) => setDays(Number(e.target.value) as Period)}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          {user && <span className="hide-m"><Avatar user={user} /></span>}
        </div>
      </div>
      <div className="pad col" style={{ gap: 24 }}>
        <h1 className="h1">Platform overview</h1>
        {failed && (
          <div className="alert a-er" role="alert">
            <b>!</b>
            <span>Some numbers couldn’t load. <a href="#" onClick={(e) => (e.preventDefault(), load())}>Retry</a></span>
          </div>
        )}
        {!data && !failed && (
          <>
            <div className="g4">{[0, 1, 2, 3].map((i) => <div key={i} className="stat col"><div className="sk" style={{ width: "60%" }} /><div className="sk" style={{ height: 30, width: "40%" }} /></div>)}</div>
            <div className="box col"><div className="sk" style={{ height: 200 }} /></div>
          </>
        )}
        {data && (
          <>
            <StatTiles d={data} />
            <div className="row" style={{ gap: 24, alignItems: "flex-start" }}>
              <WeeklyBookings d={data} />
              <ActionQueue d={data} />
            </div>
            <RecentActivity d={data} />
          </>
        )}
      </div>
    </>
  );
}
