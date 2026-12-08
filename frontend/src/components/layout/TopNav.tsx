"use client";
// Signed-in top navigation (Nav board) with the occasion links to Browse and the notification bell
// (#234, F15). AI Studio is 8th semester (DECISIONS 4 Dec 2026); log out asks first (#431). As on the Nav board, a
// provider's avatar leads to the provider area (My listings until the F17 dashboard exists). Customers
// get a "My rentals" link; administrators get their links from the admin area (AdminShell).
import { LogOut } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { homePath, useAuth } from "@/lib/auth/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog } from "@/components/ui/Dialog";
import { Bell } from "@/features/notifications/Bell";
import { OccasionLinks } from "./OccasionLinks";

export function TopNav() {
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);
  if (!user) return null;

  return (
    <header style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}>
      <div className="stripe" />
      <nav className="nav" aria-label="Main">
        <OccasionLinks />
        <Link className="logo" href={homePath(user.role)}>
          Style<i>Lease</i>
        </Link>
        <div className="ic-r">
          {user.role === "CUSTOMER" && <Link href="/rentals" className="sm">My rentals</Link>}
          <Bell />
          <Link href={user.role === "CLOTHING_PROVIDER" ? "/provider/listings" : "/profile"} className="row" style={{ gap: 8, textDecoration: "none", color: "var(--ink)" }}>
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
