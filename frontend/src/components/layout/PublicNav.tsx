// Guest top navigation (Nav board, Landing #75): stripe, announcement, occasion links, logo, log in
// and sign up. AI Studio, nearby and search icons are 8th semester. Browse pages (#108, #128) show
// no announcement.
import Link from "next/link";
import { OccasionLinks } from "./OccasionLinks";

export function PublicNav({ announce = true }: { announce?: boolean }) {
  return (
    <header style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}>
      <div className="stripe" />
      {announce && <div className="ann">Casual, formal and festive · Rent designer outfits for 3, 5 or 7 days</div>}
      <nav className="nav" aria-label="Main">
        <OccasionLinks />
        <Link className="logo" href="/">
          Style<i>Lease</i>
        </Link>
        <div className="ic-r">
          <Link href="/login" className="btn btn-l">
            Log in
          </Link>
          <Link href="/register" className="btn btn-p btn-sm">
            Sign up
          </Link>
        </div>
      </nav>
      <div className="gota" />
    </header>
  );
}
