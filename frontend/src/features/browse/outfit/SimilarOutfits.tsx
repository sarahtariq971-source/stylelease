"use client";
// "Similar outfits" band (#125): other active outfits of the same category, newest first
// (DECISIONS 6 Dec 2026). The band is left out when there are none.
import { useEffect, useState } from "react";
import { outfitsApi, type OutfitCard as Card } from "@/lib/api/outfits";
import { OutfitCard } from "../OutfitCard";

export function SimilarOutfits({ listingId }: { listingId: number }) {
  const [items, setItems] = useState<Card[]>([]);
  useEffect(() => {
    outfitsApi.similar(listingId).then(setItems, () => setItems([]));
  }, [listingId]);
  if (items.length === 0) return null;
  return (
    <section className="band">
      <div className="gota" />
      <div className="wrap sec-s">
        <h2 className="h3" style={{ marginBottom: 20 }}>Similar outfits</h2>
        <div className="g4">
          {items.map((o) => <OutfitCard key={o.listingId} outfit={o} showProvider={false} />)}
        </div>
      </div>
    </section>
  );
}
