"use client";
// #103 to #106 and #108 Browse (FR-024, UC-03, figure 5.5.4 without the location steps): active
// outfits, newest first, text search and occasion, 12 a page; loading, no results, failed, guest.
// The filter panel, sort menu and distances (#107) are 8th semester, so the results use the full width.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { outfitsApi, type OutfitPage } from "@/lib/api/outfits";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { OutfitCard, OutfitCardSkeleton } from "../OutfitCard";
import { StateBox } from "../StateBox";
import { Pager } from "./Pager";
import { SearchBox } from "./SearchBox";

const link = (q: { search?: string | null; occasion?: string | null; page?: number }) => {
  const p = new URLSearchParams();
  if (q.search) p.set("search", q.search);
  if (q.occasion) p.set("occasion", q.occasion);
  if (q.page && q.page > 1) p.set("page", String(q.page));
  return `/browse${p.size ? `?${p}` : ""}`;
};

export function BrowsePage() {
  const params = useSearchParams();
  const search = params.get("search");
  const occasion = params.get("occasion");
  const page = Math.max(1, Number(params.get("page")) || 1);
  // Each answer carries the search it belongs to, so a new search shows loading until its own answer.
  const key = `${search}|${occasion}|${page}`;
  const [answer, setAnswer] = useState<{ key: string; page?: OutfitPage; failed?: boolean } | null>(null);

  const fetchPage = useCallback(() => {
    outfitsApi.browse({ search: search ?? undefined, occasion: occasion ?? undefined, page }).then(
      (p) => setAnswer({ key, page: p }),
      (err) => {
        if (!(err instanceof ApiError)) throw err;
        setAnswer({ key, failed: true });
      },
    );
  }, [key, search, occasion, page]);
  useEffect(fetchPage, [fetchPage]);
  const retry = () => (setAnswer(null), fetchPage());
  const current = answer?.key === key ? answer : null;
  const result = current?.page ?? null;
  const failed = Boolean(current?.failed);

  const title = occasion ? `${occasion} outfits` : search ? `Results for “${search}”` : "All outfits";

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <SiteHeader />
      <div className="wrap" style={{ paddingTop: 28, paddingBottom: 56 }}>
        <div className="row sp" style={{ alignItems: "flex-end", gap: 16 }}>
          <div>
            <span className="kick">Search</span>
            <h1 className="h2" style={{ marginTop: 6 }}>{title}</h1>
          </div>
          <SearchBox key={`${search}-${occasion}`} initial={search ?? ""} occasion={occasion} />
        </div>
        {(search || occasion) && (
          <div className="row" style={{ marginTop: 16, gap: 8 }}>
            {occasion && <Link href={link({ search })} className="chip on" style={{ textDecoration: "none" }}>{occasion} ×</Link>}
            {search && <Link href={link({ occasion })} className="chip on" style={{ textDecoration: "none" }}>“{search}” ×</Link>}
            <Link href="/browse" className="btn btn-l">Clear all</Link>
          </div>
        )}
        <section style={{ marginTop: 24 }} aria-live="polite">
          {failed ? (
            <StateBox big failed title="Search didn't load" text="The server took too long to answer. Your search is kept.">
              <button type="button" className="btn btn-p" onClick={retry}>Try again</button>
            </StateBox>
          ) : result?.total === 0 ? (
            <StateBox big title={search || occasion ? "No outfits match your search" : "No outfits listed yet"}
              text={search || occasion ? "Try another word, or clear the search to see every outfit." : "New outfits appear here as soon as providers list them."}>
              {(search || occasion) && <Link href="/browse" className="btn btn-l">Clear search</Link>}
            </StateBox>
          ) : (
            <>
              <p className="sm mut" style={{ marginBottom: 16 }}>
                {result ? `${result.total} ${result.total === 1 ? "outfit" : "outfits"}` : "Loading outfits…"}
              </p>
              <div className="g4">
                {result
                  ? result.items.map((o) => <OutfitCard key={o.listingId} outfit={o} />)
                  : Array.from({ length: 8 }, (_, i) => <OutfitCardSkeleton key={i} />)}
              </div>
              {result && <Pager page={result.page} pages={result.pages} href={(p) => link({ search, occasion, page: p })} />}
            </>
          )}
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
