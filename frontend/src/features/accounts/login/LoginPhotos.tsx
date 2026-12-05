// Left panel of the login board (#1): photo frames only; the "Why rent" card was removed and the
// jaali background now covers the whole page (Khadija, 5 Dec 2026). Hidden on mobile.
// Decorative fashion photos are allowed here (DECISIONS 5 Dec 2026); light-coloured outfits
// keep the panel soft next to the form (Khadija, 5 Dec 2026).
import { LookPhoto } from "@/components/ui/LookPhoto";
import { LOOKS } from "@/lib/looks";

export function LoginPhotos() {
  return (
    <div
      className="hide-m"
      style={{
        position: "relative",
        padding: 40,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
        alignContent: "center",
      }}
    >
      <LookPhoto look={LOOKS.floralWhite} shape="w" sizes="(max-width: 1280px) 30vw, 380px" priority style={{ gridRow: "span 2", aspectRatio: "auto", minHeight: 420 }} />
      <LookPhoto look={LOOKS.formalLemon} shape="sq" sizes="(max-width: 1280px) 15vw, 200px" position="center 20%" />
      <LookPhoto look={LOOKS.lilac} shape="sq" sizes="(max-width: 1280px) 15vw, 200px" />
    </div>
  );
}
