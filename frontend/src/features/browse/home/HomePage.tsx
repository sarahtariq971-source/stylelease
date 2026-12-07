"use client";
// #97 to #99 customer home (F9): search, finish-your-profile (#98), the most rented outfits
// this month, and shop by occasion. Rental cards (#97) arrive with F10 and F12; "Your colours",
// "For you" matches and "Near you this week" are 8th semester.
import Link from "next/link";
import { useEffect, useState } from "react";
import { outfitsApi, type OutfitCard as Card } from "@/lib/api/outfits";
import { useAuth } from "@/lib/auth/useAuth";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { SearchBox } from "../browse/SearchBox";
import { OutfitCard, OutfitCardSkeleton } from "../OutfitCard";
import { FinishProfile } from "./FinishProfile";
import { OccasionTiles } from "./OccasionTiles";

export function HomePage() {
  const { user } = useAuth();
  const [popular, setPopular] = useState<Card[] | null>(null);

  useEffect(() => {
    outfitsApi.popular().then(setPopular, () => setPopular([]));
  }, []);

  if (!user) return null;
  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <TopNav />
      {/* Title and search share the top row, left-aligned with the content below (Khadija, 7 Dec 2026;
          the greeting was removed at her request on 6 Dec 2026). */}
      <section className="wrap" style={{ paddingTop: 28, paddingBottom: 24 }}>
        <div className="row sp" style={{ alignItems: "flex-end", gap: 16 }}>
          <div>
            <span className="kick">Rent for every occasion</span>
            <h1 className="h2" style={{ marginTop: 6 }}>Find your outfit</h1>
          </div>
          <SearchBox />
        </div>
      </section>
      <FinishProfile />
      {popular?.length !== 0 && (
        <section className="wrap" style={{ paddingBottom: 56 }}>
          <div>
            <div className="row sp" style={{ marginBottom: 20, alignItems: "flex-end" }}>
              <div>
                <span className="kick">Popular on StyleLease</span>
                <h2 className="h2" style={{ marginTop: 6 }}>Most rented this month</h2>
              </div>
              <Link href="/browse" className="btn btn-l">Browse all outfits</Link>
            </div>
            <div className="g4" aria-busy={popular === null}>
              {popular
                ? popular.map((o) => <OutfitCard key={o.listingId} outfit={o} />)
                : Array.from({ length: 4 }, (_, i) => <OutfitCardSkeleton key={i} />)}
            </div>
          </div>
        </section>
      )}
      <OccasionTiles />
      <SiteFooter />
    </div>
  );
}
