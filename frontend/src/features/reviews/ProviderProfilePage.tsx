"use client";
// #253 to #260 Provider profile ("storefront", FR-055): who they are, their rating over all their
// outfits' reviews, completed rentals, handover options, and tabs for outfits, reviews and details;
// a provider without outfits or reviews shows #256. Distance, map, "verified", "replies within" and
// "lending since" are left out (8th semester or times the ERD does not store, D9).
import Link from "next/link";
import { useEffect, useState } from "react";
import { outfitsApi, type ProviderProfile } from "@/lib/api/outfits";
import { RatingText } from "@/components/ui/Stars";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { OutfitCard } from "@/features/browse/OutfitCard";
import { StateBox } from "@/features/browse/StateBox";
import { ProviderAvatar } from "@/features/browse/outfit/ProviderCard";
import { ReviewList } from "./ReviewList";

type Tab = "outfits" | "reviews" | "details";

export function ProviderProfilePage({ id }: { id: number }) {
  const [p, setP] = useState<ProviderProfile | null | "gone">(null);
  const [tab, setTab] = useState<Tab>("outfits");
  useEffect(() => {
    outfitsApi.provider(id).then(setP, () => setP("gone"));
  }, [id]);

  const shell = (body: React.ReactNode) => (
    <div className="scr" style={{ minHeight: "100vh" }}><SiteHeader />{body}<SiteFooter /></div>
  );
  if (p === null) return shell(<div className="wrap sec-s"><div className="sk" style={{ width: "40%" }} /></div>);
  if (p === "gone")
    return shell(<div className="wrap sec-s"><StateBox title="This provider is not on StyleLease" text="They may have closed their account.">
      <Link href="/browse" className="btn btn-p">Browse outfits</Link></StateBox></div>);

  const v = p.provider;
  const type = v.providerType === "BOUTIQUE" ? "Boutique" : "Individual";
  const tabs: { id: Tab; label: string }[] = [
    { id: "outfits", label: `Outfits (${p.outfits.length})` }, { id: "reviews", label: `Reviews (${p.reviews.length})` }, { id: "details", label: "Provider details" },
  ];

  return shell(
    <>
      <section style={{ position: "relative", background: "var(--alt)", overflow: "hidden" }}>
        <div className="jaali" />
        <div className="wrap row sp" style={{ position: "relative", padding: "32px", alignItems: "center" }}>
          <div className="row" style={{ gap: 20, flexWrap: "nowrap" }}>
            <ProviderAvatar provider={v} large />
            <div>
              <span className="kick">{type} on StyleLease</span>
              <h1 className="h1" style={{ marginTop: 4 }}>{v.name}</h1>
              <p className="sm mut">{v.city ?? ""}</p>
              <div className="row sm" style={{ gap: 18, marginTop: 6 }}>
                <RatingText rating={v.rating} />
                <span><b>{v.completedRentals}</b> completed rentals</span>
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            {p.handoverOptions.map((h) => <span key={h} className="bdg b-ok">{h === "PICKUP" ? "Pickup" : "Delivery"}</span>)}
          </div>
        </div>
      </section>
      <div className="ajrak" />
      <div className="wrap sec-s col" style={{ gap: 20 }}>
        <div className="tabs" role="tablist" aria-label="Provider">
          {tabs.map((t) => (
            <span key={t.id} className={t.id === tab ? "on" : undefined}>
              <button type="button" role="tab" aria-selected={t.id === tab} onClick={() => setTab(t.id)}>{t.label}</button>
            </span>
          ))}
        </div>
        {tab === "outfits" && (p.outfits.length ? (
          <div className="g4">{p.outfits.map((o) => <OutfitCard key={o.listingId} outfit={o} showProvider={false} />)}</div>
        ) : <p className="box sm mut ctr">New on StyleLease. Outfits appear here once {v.name} lists them.</p>)}
        {tab === "reviews" && <div style={{ maxWidth: 760 }}><ReviewList reviews={p.reviews} showOutfit /></div>}
        {tab === "details" && (
          <dl className="kv box" style={{ maxWidth: 620 }}>
            <dt>Provider</dt><dd>{type}</dd>
            <dt>City</dt><dd>{v.city ?? "—"}</dd>
            <dt>Handover</dt><dd>{p.handoverOptions.map((h) => (h === "PICKUP" ? "Pickup" : "Delivery")).join(", ") || "—"}</dd>
            <dt>Rating</dt><dd>{v.rating.average ? `${v.rating.average.toFixed(1)} from ${v.rating.count} reviews` : "New"}</dd>
            <dt>Completed rentals</dt><dd>{v.completedRentals}</dd>
            {p.about && <><dt>About</dt><dd style={{ whiteSpace: "pre-line" }}>{p.about}</dd></>}
          </dl>
        )}
      </div>
    </>,
  );
}
