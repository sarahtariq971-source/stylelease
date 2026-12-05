// Guest top navigation (Nav board, Landing #75): stripe, announcement, logo, log in and sign up.
// The occasion links, AI Studio, nearby and search icons wait for F9 and the 8th semester.
import Link from "next/link";

export function PublicNav() {
  return (
    <header style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}>
      <div className="stripe" />
      <div className="ann">Casual, formal and festive · Rent designer outfits for 3, 5 or 7 days</div>
      <nav className="nav" aria-label="Main">
        <div className="lk" />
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
