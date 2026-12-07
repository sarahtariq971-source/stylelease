// Site footer (Foot board): ajrak band, logo, link columns, festive stripe. Only pages that exist in
// Phase 1 are linked; near me and AI Studio are 8th semester, the help pages come with F1.
import Link from "next/link";

const COLUMNS = [
  {
    title: "Rent",
    links: [
      { href: "/browse", label: "Browse outfits" },
      { href: "/register", label: "Create an account" },
    ],
  },
  { title: "Lend", links: [{ href: "/register?role=provider", label: "Become a provider" }] },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/forgot-password", label: "Forgot password" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer style={{ fontFamily: "var(--fs)", color: "var(--ink)", containerType: "inline-size" }}>
      <div className="ajrak" />
      <div style={{ background: "var(--alt)" }}>
        <div className="wrap sec-s">
          <div className="g4">
            <div className="col" style={{ gap: 10 }}>
              <Link className="logo" href="/">
                Style<i>Lease</i>
              </Link>
              <p className="sm mut">Rent outfits from women and boutiques near you, from everyday wear to formal and festive.</p>
            </div>
            {COLUMNS.map((c) => (
              <div key={c.title} className="col sm" style={{ gap: 6 }}>
                <b className="caps">{c.title}</b>
                {c.links.map((l) => (
                  <Link key={l.href} href={l.href} style={{ textDecoration: "underline" }}>
                    {l.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="hr" style={{ margin: "24px 0 14px" }} />
          <div className="row sp xs mut">
            <span>© 2026 StyleLease · CUI Wah Campus FYP</span>
            <span>Payments in test mode · Photos from Unsplash</span>
          </div>
        </div>
      </div>
      <div className="stripe" />
    </footer>
  );
}
