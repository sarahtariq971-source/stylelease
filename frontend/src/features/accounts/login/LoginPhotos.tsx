// Left panel of the login board (#1): photo frames and the "Why rent" card. Hidden on mobile.
// The frames stay empty until outfits exist: no stock or sample photos (CLAUDE.md section 4).
export function LoginPhotos() {
  return (
    <div
      className="hide-m"
      style={{
        position: "relative",
        background: "var(--alt)",
        padding: 40,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
        alignContent: "center",
      }}
    >
      <div className="jaali" />
      <div className="ph w" style={{ gridRow: "span 2", aspectRatio: "auto", minHeight: 420 }} aria-hidden />
      <div className="ph sq" aria-hidden />
      <div className="ph sq" aria-hidden />
      <div className="card" style={{ gridColumn: "span 2", display: "flex", gap: 16, alignItems: "center" }}>
        <div className="kick" style={{ whiteSpace: "nowrap", flex: "none" }}>
          Why rent
        </div>
        <p className="sm">
          Wear designer outfits for 3, 5 or 7 days. Every rental has a refundable deposit and photo-checked condition.
        </p>
      </div>
    </div>
  );
}
