"use client";
// #465 403 access denied: a signed-in user opened a page for another role.
import Link from "next/link";
import { homePath, useAuth } from "./useAuth";

export function AccessDenied() {
  const { user, logout } = useAuth();
  const home = homePath(user?.role);
  return (
    <div className="scr" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="stripe" />
      <div className="wrap row sp" style={{ paddingBlock: 18, width: "100%" }}>
        <Link className="logo" href={home}>
          Style<i>Lease</i>
        </Link>
      </div>
      <div className="ajrak" />
      <div style={{ flex: 1, position: "relative", display: "grid", placeItems: "center", padding: "56px 20px" }}>
        <div className="jaali" style={{ opacity: 0.25 }} />
        <div className="col ctr" style={{ alignItems: "center", gap: 14, maxWidth: 560, position: "relative" }}>
          <div style={{ font: "600 120px/1 var(--fd)", color: "var(--gs)", WebkitTextStroke: "1.5px var(--gold)" }}>403</div>
          <span className="kick">Access denied</span>
          <h1 className="h1">You don’t have access to this page</h1>
          <p className="mut">This area is for another kind of account. If you think this is a mistake, contact the StyleLease team.</p>
          <div className="row" style={{ justifyContent: "center", marginTop: 8 }}>
            <Link href={home} className="btn btn-p">
              Go to my dashboard
            </Link>
            <button type="button" className="btn btn-l" onClick={logout}>
              Log in as someone else
            </button>
          </div>
        </div>
      </div>
      <div className="stripe" />
    </div>
  );
}
