"use client";
// #336 all listings (and the Removed tab): photo, provider, category, status, price, paid rentals.
import type { AdminListingPage } from "@/lib/api/adminListings";
import { pkr } from "@/lib/format";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { ADMIN_LISTING_BADGE } from "./listingLabels";

type Props = { data: AdminListingPage; selected: number | null; onOpen: (id: number) => void; onPage: (page: number) => void };

export function ListingsTable({ data, selected, onOpen, onPage }: Props) {
  const from = (data.page - 1) * 10 + 1;
  return (
    <>
      <div className="tw">
        <table className="tbl">
          <thead>
            <tr><th>Listing</th><th>Provider</th><th>Category</th><th>Status</th><th>Price</th><th>Bookings</th><th aria-label="Open" /></tr>
          </thead>
          <tbody>
            {data.items.map((r) => {
              const badge = ADMIN_LISTING_BADGE[r.status];
              return (
                <tr key={r.listingId} style={{ background: r.listingId === selected ? "var(--reds)" : "transparent" }}>
                  <td>
                    <div className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
                      <ListingPhoto url={r.coverUrl ?? undefined} style={{ width: 40, padding: 0, outlineOffset: -3 }} />
                      <b>{r.name ?? "Untitled outfit"}</b>
                    </div>
                  </td>
                  <td>{r.providerName}</td>
                  <td>{r.category ?? "—"}</td>
                  <td><span className={`bdg ${badge.cls}`}>{badge.label}</span></td>
                  <td className="n">{r.rentalPrice ? pkr(r.rentalPrice) : "—"}</td>
                  <td className="n">{r.bookings}</td>
                  <td>
                    <button type="button" className="btn btn-l xs" onClick={() => onOpen(r.listingId)} aria-label={`Open ${r.name ?? "listing"}`}>
                      Open
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="row sp xs mut" style={{ marginTop: 12 }}>
        <span>Showing {from}–{from + data.items.length - 1} of {data.total.toLocaleString("en-US")}</span>
        {data.pages > 1 && (
          <div className="row" style={{ gap: 6 }}>
            {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={`chip${p === data.page ? " on" : ""}`} aria-current={p === data.page ? "page" : undefined}
                onClick={() => onPage(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
