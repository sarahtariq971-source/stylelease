"use client";
// #267 to #276 My listings (FR-016 to FR-018): tabs with counts, search, empty state (#270),
// remove with confirmation (#452) and undo (#271), refusal toast while booked (#394).
import { Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { listingsApi, type Listing, type ListingCounts, type ListingStatus, type Tab } from "@/lib/api/listings";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { listingTitle } from "../status";
import { ListingTable } from "./ListingTable";
import { RemovedAlert } from "./RemovedAlert";

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "drafts", label: "Drafts" },
  { id: "flagged", label: "Flagged" },
  { id: "removed", label: "Removed" },
];

type Removed = { listing: Listing; previous: ListingStatus };

export function MyListingsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<{ items: Listing[]; counts: ListingCounts } | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState<Listing | null>(null);
  const [removed, setRemoved] = useState<Removed | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await listingsApi.mine(tab, search));
      setError("");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    }
  }, [tab, search]);

  useEffect(() => {
    const t = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  async function remove(listing: Listing) {
    setAsking(null);
    try {
      const { previousStatus } = await listingsApi.remove(listing.listingId);
      setRemoved({ listing, previous: previousStatus });
      await load();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: err.code === "ACTIVE_BOOKING" ? "Can’t remove" : "Couldn’t remove", text: err.message });
    }
  }

  async function undo() {
    if (!removed) return;
    setRemoved(null);
    try {
      await listingsApi.restore(removed.listing.listingId, removed.previous);
      await load();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t undo", text: err.message });
    }
  }

  const expire = useCallback(() => setRemoved(null), []);
  const noListings = data !== null && data.counts.all === 0 && data.counts.removed === 0 && !search;

  return (
    <>
      <div className="topb">
        <label className="srch">
          <Search size={20} strokeWidth={1.5} aria-hidden />
          <input
            type="search"
            placeholder="Search my listings"
            aria-label="Search my listings"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ all: "unset", flex: 1, color: "var(--ink)" }}
          />
        </label>
        <Link href="/provider/listings/new" className="btn btn-p btn-sm">
          + Add listing
        </Link>
      </div>
      <div className="pad col" style={{ gap: 20 }}>
        <div className="row sp">
          <div>
            <span className="kick">M2 · Listing management</span>
            <h1 className="h1" style={{ marginTop: 6 }}>
              My listings
            </h1>
          </div>
          <span className="xs mut">You can only edit outfits you listed</span>
        </div>
        {removed && <RemovedAlert key={removed.listing.listingId} name={listingTitle(removed.listing)} onUndo={undo} onExpire={expire} />}
        {error && <Alert kind="er">{error}</Alert>}
        <div className="tabs" role="tablist" aria-label="Listing status">
          {TABS.map((t) => (
            <span key={t.id} className={t.id === tab ? "on" : undefined}>
              <button type="button" role="tab" aria-selected={t.id === tab} onClick={() => setTab(t.id)}>
                {t.label}
                {data && t.id !== "removed" ? ` (${data.counts[t.id]})` : ""}
              </button>
            </span>
          ))}
        </div>
        {noListings ? (
          <div className="box empty">
            <div className="ei">
              <svg className="ic ic24" viewBox="0 0 24 24" aria-hidden>
                <path d="M20.4 3.5 16 2a4 4 0 0 1-8 0L3.6 3.5a2 2 0 0 0-1.3 2.2l.6 3.5a1 1 0 0 0 1 .8H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.2a1 1 0 0 0 1-.8l.6-3.5a2 2 0 0 0-1.4-2.2z" />
              </svg>
            </div>
            <h2 className="h3">No outfits listed yet</h2>
            <p className="mut">Upload a few photos and add the details.</p>
            <Link href="/provider/listings/new" className="btn btn-p">
              Add your first outfit
            </Link>
          </div>
        ) : (
          <ListingTable items={data?.items ?? null} search={search} onRemove={setAsking} />
        )}
      </div>
      {asking && (
        <Dialog
          title="Remove this listing?"
          text={`“${listingTitle(asking)}” will disappear from search. Past bookings and reviews are kept.`}
          cancelLabel="Cancel"
          confirmLabel="Remove"
          danger
          onCancel={() => setAsking(null)}
          onConfirm={() => remove(asking)}
        />
      )}
    </>
  );
}
