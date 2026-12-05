"use client";
// Signed-in top navigation (Nav board). Browse, notifications and AI Studio links are hidden until
// those features exist (DECISIONS 4 Dec 2026); log out asks first (#431).
import { LogOut } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HOME_PATH, useAuth } from "@/lib/auth/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog } from "@/components/ui/Dialog";

export function TopNav() {
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);
  if (!user) return null;

  return (
    <header style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}>
      <div className="stripe" />
      <nav className="nav" aria-label="Main">
        <div className="lk" />
        <Link className="logo" href={HOME_PATH}>
          Style<i>Lease</i>
        </Link>
        <div className="ic-r">
          <Link href="/profile" className="row" style={{ gap: 8, textDecoration: "none", color: "var(--ink)" }}>
            <Avatar user={user} />
            <span className="sm hide-m">{user.name.split(" ")[0]}</span>
          </Link>
          <button type="button" className="ib" aria-label="Log out" style={{ border: 0 }} onClick={() => setAsking(true)}>
            <LogOut size={20} strokeWidth={1.5} />
          </button>
        </div>
      </nav>
      <div className="gota" />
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
    </header>
  );
}
