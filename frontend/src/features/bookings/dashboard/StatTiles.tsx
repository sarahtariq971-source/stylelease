// #261 overview tiles: active listings, requests waiting (framed in red), active rentals, rating.
import type { ProviderDashboard } from "@/lib/api/providerDashboard";

const ago = (hours: number) => (hours < 1 ? "under 1 h ago" : hours < 48 ? `${hours} h ago` : `${Math.floor(hours / 24)} days ago`);

function Tile({ label, value, note, hot }: { label: string; value: string; note: string; hot?: boolean }) {
  return (
    <div className="stat" style={hot ? { borderColor: "var(--red)" } : undefined}>
      <span className="xs mut caps">{label}</span>
      <div className="v" style={hot ? { color: "var(--redi)" } : undefined}>{value}</div>
      <span className="xs mut">{note}</span>
    </div>
  );
}

export function StatTiles({ data }: { data: ProviderDashboard }) {
  const waiting = data.requestsWaiting;
  const oldest = data.oldestRequestHours;
  return (
    <div className="g4">
      <Tile label="Active listings" value={String(data.activeListings)} note={`${data.bookedNow} booked now`} />
      <Tile label="Requests waiting" value={String(waiting)} hot={waiting > 0}
        note={waiting === 0 ? "All answered" : oldest === null ? "Answer from Requests" : `Oldest: ${ago(oldest)}`} />
      <Tile label="Active rentals" value={String(data.activeRentals)}
        note={`${data.returnsDueToday} return${data.returnsDueToday === 1 ? "" : "s"} due today`} />
      <Tile label="Rating" value={data.rating.average ? `${data.rating.average.toFixed(1)} ★` : "New"}
        note={`${data.rating.count} review${data.rating.count === 1 ? "" : "s"}`} />
    </div>
  );
}
