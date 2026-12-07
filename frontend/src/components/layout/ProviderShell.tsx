// Provider pages (ProvListings, AddListing, Availability boards, and Profile for providers): stripe,
// sidebar on web, main area. On mobile the boards hide the sidebar; each page's top bar carries its
// own links, or a page passes `mobileNav` (which brings its own stripe) to show on mobile only.
import type { ReactNode } from "react";
import { ProviderSidebar, type ProviderPage } from "./ProviderSidebar";

type Props = { active: ProviderPage; mobileNav?: ReactNode; children: ReactNode };

export function ProviderShell({ active, mobileNav, children }: Props) {
  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <div className={mobileNav ? "stripe hide-m" : "stripe"} />
      <div className="dash" style={{ minHeight: "calc(100vh - 6px)" }}>
        <div className="hide-m" style={{ flex: "0 0 260px" }}>
          <ProviderSidebar active={active} />
        </div>
        <main className="main">
          {mobileNav && <div className="only-m" style={{ flexDirection: "column" }}>{mobileNav}</div>}
          {children}
        </main>
      </div>
    </div>
  );
}
