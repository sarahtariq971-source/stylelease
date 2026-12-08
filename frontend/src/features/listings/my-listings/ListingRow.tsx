// One row of the My listings table (#267): outfit, status, size, price for 3 days, deposit, next
// booking, rating and the Edit, Dates and Remove actions. Price and deposit are left-aligned so each
// amount sits right under its heading (Khadija, 6 Dec 2026).
import Link from "next/link";
import type { Listing } from "@/lib/api/listings";
import { listingCode, pkr } from "@/lib/format";
import { ListingPhoto } from "../ListingPhoto";
import { listingTitle, nextBookingText, statusBadge } from "../status";

const money = { whiteSpace: "nowrap" } as const;

export function ListingRow({ listing, onRemove }: { listing: Listing; onRemove: (l: Listing) => void }) {
  const badge = statusBadge(listing);
  const removed = listing.status === "REMOVED";
  const live = listing.status !== "DRAFT" && !removed;
  return (
    <tr>
      <td>
        <div className="row" style={{ flexWrap: "nowrap", gap: 12 }}>
          <ListingPhoto url={listing.images[0]?.url} small />
          <div>
            <b>{listingTitle(listing)}</b>
            <div className="xs mut">{listingCode(listing.listingId)}</div>
          </div>
        </div>
      </td>
      <td>
        <span className={`bdg ${badge.cls}`}>{badge.label}</span>
      </td>
      <td>{listing.size ?? "—"}</td>
      <td style={money}>{listing.rentalPrice != null ? pkr(listing.rentalPrice) : "—"}</td>
      <td style={money}>{listing.securityDeposit != null ? pkr(listing.securityDeposit) : "—"}</td>
      <td className="xs">{nextBookingText(listing)}</td>
      {/* The average of the outfit's reviews (FR-055); a live outfit without reviews shows "New". */}
      <td>{listing.rating.average ? `${listing.rating.average.toFixed(1)} ★ (${listing.rating.count})` : live ? "New" : "—"}</td>
      <td>
        {!removed && (
          <div className="row" style={{ flexWrap: "nowrap", gap: 4 }}>
            <Link href={`/provider/listings/edit?listing=${listing.listingId}`} className="btn btn-l xs">
              Edit
            </Link>
            <Link href={`/provider/availability?listing=${listing.listingId}`} className="btn btn-l xs">
              Dates
            </Link>
            <button type="button" className="btn btn-l xs" style={{ color: "var(--er)" }} onClick={() => onRemove(listing)}>
              Remove
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
