"use client";
// Provider sidebar (Side board). Dashboard, Requests, Handover, Reviews and Notifications are hidden
// until those features exist (DECISIONS 4 Dec 2026); log out asks first (#431). Links carry a class
// so the global plain-link underline does not apply, as on the board.
import Link from "next/link";
import { Fragment, useState } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import { Dialog } from "@/components/ui/Dialog";

export type ProviderPage = "list" | "add" | "avail" | "prof";

const GROUPS: { label: string; items: { id: ProviderPage | "prof"; label: string; href: string }[] }[] = [
  {
    label: "Lend",
    items: [
      { id: "list", label: "My listings", href: "/provider/listings" },
      { id: "add", label: "Add listing", href: "/provider/listings/new" },
      { id: "avail", label: "Availability", href: "/provider/availability" },
    ],
  },
  { label: "Account", items: [{ id: "prof", label: "Profile & settings", href: "/profile" }] },
];

export function ProviderSidebar({ active }: { active: ProviderPage }) {
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);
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
            <Link key={it.id} href={it.href} className={it.id === active ? "side-a on" : "side-a"} aria-current={it.id === active ? "page" : undefined}>
              {it.label}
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
