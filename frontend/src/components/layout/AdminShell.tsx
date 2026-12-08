"use client";
// Administrator pages (Side board, admin version): stripe, sidebar on web, main area. Dashboard,
// Overview: Dashboard (F18) and Reports (F22). Manage: Users & roles (F19), Listings (F20) and
// Disputes (F14) with how many reported listings and open disputes wait, Bookings (F21), Reviews. On mobile the sidebar gives way to the top nav.
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { adminListingsApi } from "@/lib/api/adminListings";
import { disputesApi } from "@/lib/api/disputes";
import { useUnread } from "@/features/notifications/useUnread";
import { useAuth } from "@/lib/auth/useAuth";
import { Dialog } from "@/components/ui/Dialog";
import { TopNav } from "./TopNav";

export const ADMIN_COUNTS_EVENT = "stylelease:admin-counts";

export function AdminShell({ active = "disputes", children }: { active?: "dashboard" | "reports" | "users" | "listings" | "bookings" | "reviews" | "disputes" | "notifications" | "profile"; children: ReactNode }) {
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);
  const [open, setOpen] = useState(0);
  const [reported, setReported] = useState(0);
  const { unread } = useUnread();
  useEffect(() => {
    const refresh = () => {
      disputesApi.list(false).then((rows) => setOpen(rows.length), () => undefined);
      adminListingsApi.counts().then((c) => setReported(c.reported), () => undefined);
    };
    refresh();
    // Pages fire this after a decision so the sidebar counts stay current.
    window.addEventListener(ADMIN_COUNTS_EVENT, refresh);
    return () => window.removeEventListener(ADMIN_COUNTS_EVENT, refresh);
  }, []);

  const overview = [
    { id: "dashboard", href: "/admin/dashboard", label: "Dashboard", count: 0 },
    { id: "reports", href: "/admin/reports", label: "Reports", count: 0 },
  ];
  const manage = [
    { id: "users", href: "/admin/users", label: "Users & roles", count: 0 },
    { id: "listings", href: "/admin/listings", label: "Listings", count: reported },
    { id: "bookings", href: "/admin/bookings", label: "Bookings", count: 0 },
    { id: "reviews", href: "/admin/reviews", label: "Reviews", count: 0 },
    { id: "disputes", href: "/admin/disputes", label: "Disputes", count: open },
  ];

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <div className="stripe hide-m" />
      <div className="dash" style={{ minHeight: "calc(100vh - 6px)" }}>
        <div className="hide-m" style={{ flex: "0 0 260px" }}>
          <aside className="side" aria-label="Dashboard" style={{ maxWidth: "none", height: "100%" }}>
            <Link className="logo" href="/admin/dashboard" style={{ padding: "4px 24px 6px" }}>Style<i>Lease</i></Link>
            <div className="xs mut" style={{ padding: "0 24px 10px" }}>Administrator · {user?.name}</div>
            <div className="gota" style={{ margin: "0 24px 8px" }} />
            <div className="gl">Overview</div>
            {overview.map((m) => (
              <Link key={m.id} href={m.href} className={active === m.id ? "side-a on" : "side-a"} aria-current={active === m.id ? "page" : undefined}>
                {m.label}
              </Link>
            ))}
            <div className="gl">Manage</div>
            {manage.map((m) => (
              <Link key={m.id} href={m.href} className={active === m.id ? "side-a on" : "side-a"} aria-current={active === m.id ? "page" : undefined}>
                {m.label}{m.count > 0 && <span className="cnt">{m.count}</span>}
              </Link>
            ))}
            <div className="gl">Account</div>
            <Link href="/notifications" className={active === "notifications" ? "side-a on" : "side-a"} aria-current={active === "notifications" ? "page" : undefined}>
              Notifications{unread > 0 && <span className="cnt">{unread}</span>}
            </Link>
            <Link href="/profile" className={active === "profile" ? "side-a on" : "side-a"} aria-current={active === "profile" ? "page" : undefined}>Profile &amp; password</Link>
            <a href="#" className="side-a" onClick={(e) => (e.preventDefault(), setAsking(true))}>Log out</a>
          </aside>
        </div>
        <main className="main">
          <div className="only-m" style={{ flexDirection: "column" }}>
            <TopNav />
            {/* The boards hide the sidebar on mobile without a replacement, so its links become a
                scrolling tab row here. */}
            <nav className="tabs" aria-label="Admin" style={{ padding: "0 16px" }}>
              {[...overview, ...manage].map((m) => (
                <span key={m.id} className={active === m.id ? "on" : undefined} style={{ flex: "none" }}>
                  <Link href={m.href} aria-current={active === m.id ? "page" : undefined} style={{ color: "inherit", textDecoration: "none" }}>{m.label}{m.count > 0 ? ` (${m.count})` : ""}</Link>
                </span>
              ))}
            </nav>
          </div>
          {children}
        </main>
      </div>
      {asking && (
        <Dialog title="Log out of StyleLease?" text="You will need your email and password to log back in." cancelLabel="Stay"
          confirmLabel="Log out" onCancel={() => setAsking(false)} onConfirm={() => (setAsking(false), logout())} />
      )}
    </div>
  );
}
