"use client";
// Administrator pages (Side board, admin version): stripe, sidebar on web, main area. Dashboard,
// Reports, Users, Listings and Bookings come with Module 8 (F18 to F22) and are hidden until then;
// Disputes shows the number of open disputes (F14). On mobile the sidebar gives way to the top nav.
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { disputesApi } from "@/lib/api/disputes";
import { useAuth } from "@/lib/auth/useAuth";
import { Dialog } from "@/components/ui/Dialog";
import { TopNav } from "./TopNav";

export function AdminShell({ active = "disputes", children }: { active?: "disputes" | "profile"; children: ReactNode }) {
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);
  const [open, setOpen] = useState(0);
  useEffect(() => {
    disputesApi.list(false).then((rows) => setOpen(rows.length), () => undefined);
  }, []);

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <div className="stripe hide-m" />
      <div className="dash" style={{ minHeight: "calc(100vh - 6px)" }}>
        <div className="hide-m" style={{ flex: "0 0 260px" }}>
          <aside className="side" aria-label="Dashboard" style={{ maxWidth: "none", height: "100%" }}>
            <Link className="logo" href="/admin/disputes" style={{ padding: "4px 24px 6px" }}>Style<i>Lease</i></Link>
            <div className="xs mut" style={{ padding: "0 24px 10px" }}>Administrator · {user?.name}</div>
            <div className="gota" style={{ margin: "0 24px 8px" }} />
            <div className="gl">Manage</div>
            <Link href="/admin/disputes" className={active === "disputes" ? "side-a on" : "side-a"} aria-current={active === "disputes" ? "page" : undefined}>
              Disputes{open > 0 && <span className="cnt">{open}</span>}
            </Link>
            <div className="gl">Account</div>
            <Link href="/profile" className={active === "profile" ? "side-a on" : "side-a"} aria-current={active === "profile" ? "page" : undefined}>Profile &amp; password</Link>
            <a href="#" className="side-a" onClick={(e) => (e.preventDefault(), setAsking(true))}>Log out</a>
          </aside>
        </div>
        <main className="main">
          <div className="only-m" style={{ flexDirection: "column" }}><TopNav /></div>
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
