// Legend under the calendar (#299), as on the Availability board.
const ITEMS = [
  ["Available", "var(--sf)"],
  ["Booked", "var(--gs)"],
  ["Blocked by you", "repeating-linear-gradient(45deg,var(--alt) 0 4px,var(--sf) 4px 8px)"],
  ["Selected", "var(--reds)"],
];

export function CalendarLegend() {
  return (
    <div className="row" style={{ gap: 14, marginTop: 14, fontSize: 13 }}>
      {ITEMS.map(([label, bg]) => (
        <span key={label} className="row" style={{ gap: 6 }}>
          <i className="sw" style={{ width: 16, height: 16, background: bg }} />
          {label}
        </span>
      ))}
    </div>
  );
}
