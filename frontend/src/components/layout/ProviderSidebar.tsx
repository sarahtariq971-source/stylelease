"use client";
// Provider sidebar (Side board): Dashboard (F17) first; Reviews opens the provider's public page with
// their reviews (F16); Notifications shows the unread count (F15); Requests shows the number of new requests (F10); log out asks first (#431). Links carry a class
// so the global plain-link underline does not apply, as on the board.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { bookingsApi } from "@/lib/api/bookings";
import { useUnread } from "@/features/notifications/useUnread";
import { useAuth } from "@/lib/auth/useAuth";
import { Dialog } from "@/components/ui/Dialog";

export type ProviderPage = "dash" | "list" | "add" | "avail" | "req" | "hand" | "notif" | "prof";

const GROUPS: { label: string; items: { id: ProviderPage | "rev"; label: string; href: string }[] }[] = [
  {
    label: "Lend",
    items: [
      { id: "dash", label: "Dashboard", href: "/provider/dashboard" },
      { id: "list", label: "My listings", href: "/provider/listings" },
      { id: "add", label: "Add listing", href: "/provider/listings/new" },
      { id: "avail", label: "Availability", href: "/provider/availability" },
    ],
  },
  {
    label: "Rentals",
    items: [
      { id: "req", label: "Requests", href: "/provider/requests" },
      { id: "hand", label: "Handover & returns", href: "/provider/requests?tab=handover" },
      { id: "rev", label: "Reviews", href: "/providers/" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "notif", label: "Notifications", href: "/notifications" },
      { id: "prof", label: "Profile & settings", href: "/profile" },
    ],
  },
];

export function ProviderSidebar({ active: page }: { active: ProviderPage }) {
  const { user, logout } = useAuth();
  // Requests and "Handover & returns" are tabs of one page; the tab decides which link is current.
  const tab = useSearchParams().get("tab");
  const active = page === "req" && tab && tab !== "new" ? "hand" : page;
  const [asking, setAsking] = useState(false);
  const [fresh, setFresh] = useState(0);
  const { unread } = useUnread();
  useEffect(() => {
    bookingsApi.requests("new").then((d) => setFresh(d.counts.new), () => undefined);
  }, [active]);
  if (!user) return null;

  return (
    <aside className="side" aria-label="Dashboard" style={{ maxWidth: "none", height: "100%" }}>
      <Link className="logo" href="/" style={{ padding: "4px 24px 6px" }}>
        Style<i>Lease</i>
      </Link>
      <div className="xs mut" style={{ padding: "0 24px 10px" }}>
        Clothing provider · {user.boutiqueName || user.name}
      </div>
      <div className="gota" style={{ margin: "0 24px 8px" }} />
      {GROUPS.map((g) => (
        <Fragment key={g.label}>
          <div className="gl">{g.label}</div>
          {g.items.map((it) => (
            <Link key={it.id} href={it.id === "rev" ? `${it.href}${user.userId}` : it.href} className={it.id === active ? "side-a on" : "side-a"} aria-current={it.id === active ? "page" : undefined}>
              {it.label}
              {it.id === "req" && fresh > 0 && <span className="cnt">{fresh}</span>}
              {it.id === "notif" && unread > 0 && <span className="cnt">{unread}</span>}
            </Link>
          ))}
        </Fragment>
      ))}
      <a href="#" className="side-a" onClick={(e) => (e.preventDefault(), setAsking(true))}>
        Log out
      </a>
      {asking && (
        <Dialog
          title="Log out of StyleLease?"
          text="You will need your email and password to log back in."
          cancelLabel="Stay"
          confirmLabel="Log out"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            logout();
          }}
        />
      )}
    </aside>
  );
}
