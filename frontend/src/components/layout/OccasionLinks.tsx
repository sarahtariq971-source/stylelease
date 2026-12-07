"use client";
// Occasion links of the Nav board (Mehndi, Baraat, Valima, Eid), each opening Browse for that
// occasion; the current one is underlined. AI Studio is 8th semester and left out. Each link has a
// class so the global plain-link underline does not apply, as on the board.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export const NAV_OCCASIONS = ["Mehndi", "Baraat", "Valima", "Eid"];

export function OccasionLinks() {
  const onBrowse = usePathname() === "/browse";
  const current = useSearchParams().get("occasion");
  return (
    <div className="lk">
      {NAV_OCCASIONS.map((o) => (
        <Link key={o} href={`/browse?occasion=${o}`} className={onBrowse && current === o ? "nl on" : "nl"}>
          {o}
        </Link>
      ))}
    </div>
  );
}
