"use client";
// #335 left column: reported listings, the open one marked (.q.on), with the latest reason.
import type { AdminListingRow } from "@/lib/api/adminListings";
import { ListingPhoto } from "@/features/listings/ListingPhoto";

type Props = { rows: AdminListingRow[]; selected: number | null; onOpen: (id: number) => void };

export function ReportQueue({ rows, selected, onOpen }: Props) {
  return (
    <aside className="box" style={{ padding: 0 }} aria-label="Reported listings">
      {rows.map((r) => (
        <button key={r.listingId} type="button" className={`q${r.listingId === selected ? " on" : ""}`}
          aria-current={r.listingId === selected ? "true" : undefined} onClick={() => onOpen(r.listingId)}>
          <ListingPhoto url={r.coverUrl ?? undefined} style={{ padding: 0, outlineOffset: -4 }} />
          <div style={{ minWidth: 0 }}>
            <b className="sm">{r.name ?? "Untitled outfit"}</b>
            <div className="xs mut">{r.providerName}</div>
            {r.latestReason && <span className="bdg b-wa" style={{ marginTop: 4 }}>{r.latestReason}</span>}
          </div>
        </button>
      ))}
    </aside>
  );
}
