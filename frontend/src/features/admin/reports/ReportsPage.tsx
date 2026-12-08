"use client";
// #367 to #378 Reports (F22, FR-062, FR-065, UC-09): users, listings, bookings and activity for one
// calendar month; each view is saved as a Report (ERD) and can be exported as CSV (toast #425).
// The board's "Download PDF" is left out (CSV only, DECISIONS 8 Dec 2026).
import { BarChart3 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, downloadFile } from "@/lib/api/client";
import { adminReportsApi, type Report, type ReportType } from "@/lib/api/adminReports";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { ReportView } from "./ReportView";

const TABS: [ReportType, string][] = [["users", "Users"], ["listings", "Listings"], ["bookings", "Bookings"], ["activity", "Activity log"]];
const pad = (n: number) => String(n).padStart(2, "0");

// The current month and the five before it, as "1 Dec – 31 Dec 2026".
function months() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    const mon = first.toLocaleDateString("en-GB", { month: "short" });
    return {
      value: `${first.getFullYear()}-${pad(first.getMonth() + 1)}`,
      start: `${first.getFullYear()}-${pad(first.getMonth() + 1)}-01`,
      end: `${last.getFullYear()}-${pad(last.getMonth() + 1)}-${pad(last.getDate())}`,
      label: `1 ${mon} – ${last.getDate()} ${mon} ${first.getFullYear()}`,
      file: `${mon.toLowerCase()}-${first.getFullYear()}`,
    };
  });
}

export function ReportsPage() {
  const router = useRouter();
  const toast = useToast();
  const params = useSearchParams().get("type");
  const type: ReportType = TABS.some(([t]) => t === params) ? (params as ReportType) : "bookings";
  const options = months();
  const [month, setMonth] = useState(options[0].value);
  const range = options.find((o) => o.value === month) ?? options[0];
  // The answer remembers which tab and month it is for, so a new choice shows "Building…" at once.
  const key = `${type}|${range.start}`;
  const [result, setResult] = useState<{ key: string; report?: Report; error?: string } | null>(null);
  const current = result?.key === key ? result : null;
  const report = current?.report ?? null;
  const error = current?.error ?? "";

  useEffect(() => {
    adminReportsApi.generate(type, range.start, range.end).then((r) => setResult({ key, report: r }), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setResult({ key, error: err.message });
    });
  }, [type, range.start, range.end, key]);

  async function exportCsv() {
    if (!report) return;
    const name = `${type}-${range.file}.csv`;
    try {
      await downloadFile(adminReportsApi.csvPath(report.reportId), name);
      toast.show({ kind: "ok", title: "Report exported", text: name });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Export failed", text: err.message });
    }
  }

  return (
    <div className="pad col" style={{ gap: 20 }}>
      <div className="row sp">
        <h1 className="h1">Reports</h1>
        <div className="row">
          <select className="in" style={{ width: "auto", minHeight: 44 }} aria-label="Date range" value={month} onChange={(e) => setMonth(e.target.value)}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button type="button" className="btn btn-s btn-sm" disabled={!report || report.empty} onClick={exportCsv}>CSV</button>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label="Report">
        {TABS.map(([id, label]) => (
          <span key={id} className={id === type ? "on" : undefined} style={{ flex: "none" }}>
            <button type="button" role="tab" aria-selected={id === type} onClick={() => router.replace(`/admin/reports?type=${id}`)}>{label}</button>
          </span>
        ))}
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {!report && !error && (
        <div className="box empty">
          <div className="spin" aria-hidden />
          <h2 className="h3">Building your report…</h2>
          <p className="mut">Counting {TABS.find(([t]) => t === type)?.[1].toLowerCase()} for {range.label}.</p>
        </div>
      )}
      {report?.empty && (
        <div className="box empty">
          <div className="ei"><BarChart3 size={24} strokeWidth={1.5} aria-hidden /></div>
          <h2 className="h3">No data for {range.label}</h2>
          <p className="mut">The platform had no activity of this kind in this period. Pick another month.</p>
        </div>
      )}
      {report && !report.empty && <ReportView report={report} />}
    </div>
  );
}
