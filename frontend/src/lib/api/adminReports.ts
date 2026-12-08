// /api/admin/reports calls (F22, FR-062, FR-065): administrators only.
import { api } from "./client";

export type ReportType = "users" | "listings" | "bookings" | "activity";
export type Report = {
  reportId: number;
  reportType: ReportType;
  start: string;
  end: string;
  generatedDate: string;
  empty: boolean;
  stats: { label: string; value: string; note: string }[];
  chartTitle: string;
  bars: { label: string; value: number }[];
  head: string[];
  rows: string[][];
};

export const adminReportsApi = {
  generate: (reportType: ReportType, start: string, end: string) =>
    api<Report>("/admin/reports", { method: "POST", body: { reportType, start, end } }),
  csvPath: (id: number) => `/admin/reports/${id}/export.csv`,
};
