// Header of the account pages: festive stripe, logo centred with one link at the right end
// (Khadija, 5 Dec 2026), then a band (gota lace on Register and Onboarding, ajrak on the
// password pages), as the boards show.
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthHeader({ right, band }: { right: ReactNode; band: "gota" | "ajrak" }) {
  return (
    <>
      <div className="stripe" />
      <div className="auth-head">
        <span aria-hidden />
        <Link className="logo" href="/">
          Style<i>Lease</i>
        </Link>
        <div className="auth-head-end">{right}</div>
      </div>
      <div className={band} />
    </>
  );
}
