// "Shop by occasion" band (#97, #98): one tile per occasion, each opening Browse for it.
import Link from "next/link";
import { NAV_OCCASIONS } from "@/components/layout/OccasionLinks";

export function OccasionTiles() {
  return (
    <div className="band">
      <div className="gota" />
      <section className="sec-s">
        <div className="wrap">
          <div className="row sp" style={{ marginBottom: 20 }}>
            <h2 className="h3">Shop by occasion</h2>
            <Link href="/browse" className="btn btn-l">See all</Link>
          </div>
          <div className="g4">
            {NAV_OCCASIONS.map((o) => (
              <Link key={o} href={`/browse?occasion=${o}`} className="ph w" style={{ textDecoration: "none", color: "var(--ink)", font: "600 22px var(--fd)" }}>
                {o}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
