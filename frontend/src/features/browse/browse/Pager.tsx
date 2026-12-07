// Page numbers and "Next page" under the results (#103), 12 outfits a page.
import Link from "next/link";

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages < 2) return null;
  return (
    <nav className="row" aria-label="Pages" style={{ justifyContent: "center", marginTop: 32, gap: 6 }}>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link key={p} href={href(p)} className={p === page ? "chip on" : "chip"} aria-current={p === page ? "page" : undefined}
          style={{ textDecoration: "none" }}>
          {p}
        </Link>
      ))}
      {page < pages && (
        <Link href={href(page + 1)} className="btn btn-l" style={{ marginLeft: 10 }}>
          Next page
        </Link>
      )}
    </nav>
  );
}
