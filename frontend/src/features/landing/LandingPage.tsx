"use client";
// Landing page: #75 for guests, #76 for a signed-in user (signed-in navigation and a link to their
// page). The search bar, nearby map and AI Studio sections are 8th semester and left out.
import { HOME_PATH, useAuth } from "@/lib/auth/useAuth";
import { PublicNav } from "@/components/layout/PublicNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { HowRenting, LendBanner, RentalPromise } from "./LandingSections";
import { LookRunway } from "./LookRunway";

export function LandingPage() {
  const { status } = useAuth();
  const signedIn = status === "in";

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      {signedIn ? <TopNav /> : <PublicNav />}
      <section style={{ paddingTop: 36, position: "relative" }}>
        <div className="wrap row sp" style={{ alignItems: "flex-end", gap: 24 }}>
          <h1 className="h-hero" style={{ maxWidth: "15ch" }}>
            Designer outfits for every occasion, <i style={{ fontWeight: 500 }}>rented</i> in your city.
          </h1>
          <p className="sm mut" style={{ maxWidth: "34ch" }}>
            Rent from women and boutiques in your city for 3, 5 or 7 days. Pay rent online, get your deposit back on return.
          </p>
        </div>
        <LookRunway
          primary={signedIn ? { href: HOME_PATH, label: "Open my profile" } : { href: "/register", label: "Start renting" }}
          secondary={
            signedIn ? { href: "/profile?tab=security", label: "Account security" } : { href: "/register?role=provider", label: "Lend your outfits" }
          }
        />
      </section>
      <HowRenting />
      <RentalPromise />
      <LendBanner href={signedIn ? HOME_PATH : "/register?role=provider"} />
      <SiteFooter />
    </div>
  );
}
