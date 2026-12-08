"use client";
// The notification centre inside each role's layout: the provider and admin sidebars, or the top
// navigation for customers.
import { useAuth } from "@/lib/auth/useAuth";
import { AdminShell } from "@/components/layout/AdminShell";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { TopNav } from "@/components/layout/TopNav";
import { NotificationsPage } from "./NotificationsPage";

export function NotificationsShell() {
  const { user } = useAuth();
  if (user?.role === "CLOTHING_PROVIDER")
    return <ProviderShell active="notif" mobileNav={<TopNav />}><div className="pad"><NotificationsPage /></div></ProviderShell>;
  if (user?.role === "ADMINISTRATOR")
    return <AdminShell active="notifications"><div className="pad"><NotificationsPage /></div></AdminShell>;
  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <TopNav />
      <div className="wrap sec-s" style={{ maxWidth: 960, marginLeft: 0 }}><NotificationsPage /></div>
    </div>
  );
}
