"use client";
// #335 to #344 Listings (F20, FR-063, UC-09): the reported queue with the open listing beside it,
// all listings and removed ones with search; decisions show the alert and toast of #337, #338.
import { Check, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminListingsApi, type AdminListingDetail, type AdminListingPage, type ListingCounts, type ListingTab } from "@/lib/api/adminListings";
import type { ListingStatus } from "@/lib/api/listings";
import { ADMIN_COUNTS_EVENT } from "@/components/layout/AdminShell";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { ModerationCard, type Decision } from "./ModerationCard";
import { ListingsTable } from "./ListingsTable";
import { ReportQueue } from "./ReportQueue";
import { ADMIN_LISTING_BADGE } from "./listingLabels";

const TABS: [ListingTab, string][] = [["reported", "Reported"], ["all", "All listings"], ["removed", "Removed"]];

export function ListingsPage() {
  const router = useRouter();
  const toast = useToast();
  const tab = (useSearchParams().get("tab") as ListingTab) || "reported";
  const [counts, setCounts] = useState<ListingCounts | null>(null);
  const [data, setData] = useState<AdminListingPage | null>(null);
  const [open, setOpen] = useState<AdminListingDetail | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<ListingStatus | "">("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const fail = (err: unknown) => {
    if (!(err instanceof ApiError)) throw err;
    setError(err.message);
  };
  const show = useCallback((id: number) => adminListingsApi.get(id).then(setOpen, fail), []);

  const load = useCallback(() => {
    adminListingsApi.counts().then(setCounts, fail);
    adminListingsApi.list(tab, q, status, page).then((d) => {
      setData(d);
      setError("");
      // The reported queue opens its first listing, as on the board (#335).
      if (tab === "reported") {
        if (d.items.length) show(d.items[0].listingId);
        else setOpen(null);
      }
    }, fail);
  }, [tab, q, status, page, show]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  function switchTab(next: ListingTab) {
    setOpen(null);
    setDone("");
    setPage(1);
    router.replace(`/admin/listings?tab=${next}`);
  }

  function decided(decision: Decision, before: AdminListingDetail, after: AdminListingDetail) {
    const name = `"${after.name ?? "Untitled outfit"}"`;
    if (decision === "fix") {
      toast.show({ kind: "ok", title: "Note sent", text: "The provider was asked to fix the listing." });
      setOpen(after);
      return;
    }
    if (decision === "dismiss") {
      setDone(`Report dismissed. ${name} is visible in search again. The provider and reporter were notified.`);
      toast.show({ kind: "ok", title: "Report dismissed", text: "Listing is live again." });
    } else {
      const n = before.futureBookings;
      setDone(n ? `${name} was removed. Its ${n} future booking${n === 1 ? " was" : "s were"} cancelled and refunded.`
        : `${name} was removed. The provider and reporter were notified.`);
      toast.show({ kind: "ok", title: "Listing removed", text: "Provider and reporter notified." });
    }
    setOpen(null);
    load();
    window.dispatchEvent(new Event(ADMIN_COUNTS_EVENT));
  }

  const empty = data !== null && data.items.length === 0;
  return (
    <div className="pad col" style={{ gap: 20 }}>
      <h1 className="h1">Listings</h1>
      <div className="tabs" role="tablist" aria-label="Listings">
        {TABS.map(([id, label]) => (
          <span key={id} className={id === tab ? "on" : undefined}>
            <button type="button" role="tab" aria-selected={id === tab} onClick={() => switchTab(id)}>
              {label}{counts ? ` (${counts[id].toLocaleString("en-US")})` : ""}
            </button>
          </span>
        ))}
      </div>
      {done && <Alert kind="ok">{done}</Alert>}
      {error && <Alert kind="er">{error}</Alert>}
      {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
      {tab === "reported" && empty && (
        <div className="box empty">
          <div className="ei" style={{ background: "var(--oks)", color: "var(--ok)" }}><Check size={24} strokeWidth={1.5} aria-hidden /></div>
          <h2 className="h3">No reported listings</h2>
          <p className="mut">Nothing needs review right now.</p>
        </div>
      )}
      {tab === "reported" && data && !empty && (
        <div className="row" style={{ gap: 24, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 300px", minWidth: 0 }}>
            <ReportQueue rows={data.items} selected={open?.listingId ?? null} onOpen={show} />
          </div>
          <div style={{ flex: "2 1 624px", minWidth: 0 }}>{open && <ModerationCard key={open.listingId} listing={open} onDecided={decided} />}</div>
        </div>
      )}
      {tab !== "reported" && (
        <>
          <div className="row">
            <label className="srch" style={{ maxWidth: 360, flex: "1 1 220px" }}>
              <Search size={20} strokeWidth={1.5} aria-hidden />
              <input type="search" placeholder="Search listings" aria-label="Search listings" value={q}
                onChange={(e) => (setQ(e.target.value), setPage(1))} style={{ all: "unset", flex: 1, color: "var(--ink)" }} />
            </label>
            {tab === "all" && (
              <select className="in" style={{ width: "auto", minHeight: 44 }} aria-label="Filter by status" value={status}
                onChange={(e) => (setStatus(e.target.value as ListingStatus | ""), setPage(1))}>
                <option value="">All statuses</option>
                {(Object.keys(ADMIN_LISTING_BADGE) as ListingStatus[]).map((s) => <option key={s} value={s}>{ADMIN_LISTING_BADGE[s].label}</option>)}
              </select>
            )}
          </div>
          {empty && <div className="box empty"><h2 className="h3">No listings match</h2><p className="mut">Check the spelling or clear the filters.</p></div>}
          {data && !empty && <ListingsTable data={data} selected={open?.listingId ?? null} onOpen={show} onPage={setPage} />}
          {open && <ModerationCard key={open.listingId} listing={open} onDecided={decided} />}
        </>
      )}
    </div>
  );
}
