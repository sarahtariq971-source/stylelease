// Header of the account pages: festive stripe, logo row with one link on the right, then a band
// (gota lace on Register and Onboarding, ajrak on the password pages), as the boards show.
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthHeader({ right, band }: { right: ReactNode; band: "gota" | "ajrak" }) {
  return (
    <>
      <div className="stripe" />
      <div className="wrap row sp" style={{ paddingBlock: 18 }}>
        <Link className="logo" href="/">
          Style<i>Lease</i>
        </Link>
        {right}
      </div>
      <div className={band} />
    </>
  );
}
