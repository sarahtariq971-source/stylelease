// The My listings table (#267) with its loading rows and the note under it.
import type { Listing } from "@/lib/api/listings";
import { ListingRow } from "./ListingRow";

const HEADS = ["Outfit", "Status", "Size", "Price / 3 days", "Deposit", "Next booking", "Rating", ""];

type Props = { items: Listing[] | null; search: string; onRemove: (l: Listing) => void };

export function ListingTable({ items, search, onRemove }: Props) {
  return (
    <>
      <div className="tw">
        <table className="tbl lst">
          <thead>
            <tr>
              {HEADS.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items === null &&
              [0, 1, 2].map((i) => (
                <tr key={i} aria-hidden>
                  <td colSpan={HEADS.length}>
                    <div className="sk" style={{ width: `${70 - i * 15}%` }} />
                  </td>
                </tr>
              ))}
            {items?.length === 0 && (
              <tr>
                <td colSpan={HEADS.length} className="mut ctr" style={{ padding: 32 }}>
                  {search.trim() ? `No outfits match “${search.trim()}”.` : "No outfits in this tab."}
                </td>
              </tr>
            )}
            {items?.map((l) => <ListingRow key={l.listingId} listing={l} onRemove={onRemove} />)}
          </tbody>
        </table>
      </div>
      <p className="xs mut">Booked outfits can&apos;t be removed until their rentals finish.</p>
    </>
  );
}
