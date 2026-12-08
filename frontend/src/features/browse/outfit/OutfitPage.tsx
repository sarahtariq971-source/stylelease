"use client";
// #125 to #131 outfit detail (FR-024, UC-03): photos and viewer, details, availability, provider
// card, reviews and similar outfits, for guests (#128) and customers. A listing that is not Active,
// or whose provider is suspended, shows #131.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { outfitsApi, type OutfitDetail } from "@/lib/api/outfits";
import { useAuth } from "@/lib/auth/useAuth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StateBox } from "../StateBox";
import { Gallery } from "./Gallery";
import { OutfitAbout } from "./OutfitAbout";
import { OutfitSummary } from "./OutfitSummary";
import { ProviderCard } from "./ProviderCard";
import { ReportListing } from "./ReportListing";
import { SimilarOutfits } from "./SimilarOutfits";

type State = { kind: "loading" } | { kind: "ok"; outfit: OutfitDetail } | { kind: "gone" } | { kind: "failed"; text: string };

export function OutfitPage({ id }: { id: number }) {
  const { status, user } = useAuth();
  const [state, setState] = useState<State>({ kind: "loading" });

  const fetchOutfit = useCallback(() => {
    outfitsApi.get(id).then((outfit) => setState({ kind: "ok", outfit }), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setState(err.status === 404 || err.status === 422 ? { kind: "gone" } : { kind: "failed", text: err.message });
    });
  }, [id]);
  useEffect(fetchOutfit, [fetchOutfit]);
  const retry = () => (setState({ kind: "loading" }), fetchOutfit());

  const outfit = state.kind === "ok" ? state.outfit : null;
  const occasion = outfit?.occasions[0];
  const home = user?.role === "CUSTOMER" ? "/home" : "/";

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <div className="wrap" style={{ paddingTop: 18 }}>
        <p className="xs mut">
          <Link href={home}>Home</Link> /{" "}
          {occasion ? <><Link href={`/browse?occasion=${encodeURIComponent(occasion)}`}>{occasion}</Link> / </> : <><Link href="/browse">Browse</Link> / </>}
          {outfit?.name ?? "Outfit"}
        </p>
      </div>
      {state.kind === "gone" && (
        <div className="wrap sec-s">
          <StateBox title="This outfit is no longer listed" text="The provider removed it or it is under review.">
            <Link href="/browse" className="btn btn-p">See similar outfits</Link>
          </StateBox>
        </div>
      )}
      {state.kind === "failed" && (
        <div className="wrap sec-s">
          <StateBox failed title="This outfit didn't load" text={state.text}>
            <button type="button" className="btn btn-p" onClick={retry}>Try again</button>
          </StateBox>
        </div>
      )}
      {state.kind === "loading" && (
        <section className="wrap sec-s split" aria-busy="true">
          <div className="ph w" />
          <div className="col" style={{ gap: 14 }}>
            <div className="sk" style={{ width: "40%" }} />
            <div className="sk" style={{ width: "80%", height: 32 }} />
            <div className="sk" style={{ width: "60%" }} />
          </div>
        </section>
      )}
      {outfit && (
        <>
          <section className="wrap sec-s split">
            <Gallery name={outfit.name} images={outfit.images} />
            <OutfitSummary outfit={outfit} guest={status === "out"} back={encodeURIComponent(`/outfits/${id}`)} />
          </section>
          <div className="ajrak" style={{ marginTop: 20 }} />
          <section className="wrap sec g3">
            <OutfitAbout outfit={outfit} />
            <div className="col" style={{ gap: 12, alignSelf: "start" }}>
              <ProviderCard provider={outfit.provider} />
              {user?.role === "CUSTOMER" && outfit.reportable && <ReportListing listingId={outfit.listingId} />}
            </div>
          </section>
          <SimilarOutfits listingId={outfit.listingId} />
        </>
      )}
      <SiteFooter />
    </div>
  );
}
