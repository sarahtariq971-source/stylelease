"use client";
// #229 to #240 Notification centre (FR-056, FR-057, UC-08 steps 1 and 2): All, Unread, Bookings and
// Reminders; today's and earlier notifications; mark one or all as read (#419); all caught up (#233).
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { notificationsApi, type NotificationList, type NotificationTab } from "@/lib/api/notifications";
import { useAuth } from "@/lib/auth/useAuth";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { isToday } from "./notice";
import { NotificationItem } from "./NotificationItem";

const TABS: { id: NotificationTab; label: string }[] = [
  { id: "all", label: "All" }, { id: "unread", label: "Unread" }, { id: "bookings", label: "Bookings" }, { id: "reminders", label: "Reminders" },
];

export function NotificationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const params = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get("tab"))?.id ?? "all") as NotificationTab;
  const [data, setData] = useState<NotificationList | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    notificationsApi.list(tab).then((d) => (setData(d), setError("")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [tab]);
  useEffect(load, [load]);

  async function read(id: number) {
    await notificationsApi.read(id).catch(() => undefined);
    load();
    window.dispatchEvent(new Event("sl-notifications"));
  }
  async function readAll() {
    await notificationsApi.readAll();
    toast.show({ kind: "ok", title: "All marked as read", text: "You’re all caught up." });
    load();
    window.dispatchEvent(new Event("sl-notifications"));
  }

  if (!user) return null;
  const items = data?.items ?? [];
  const groups = [{ label: "Today", list: items.filter((n) => isToday(n.sentDate)) }, { label: "Earlier", list: items.filter((n) => !isToday(n.sentDate)) }];

  return (
    <div className="col" style={{ gap: 20 }}>
      <div className="row sp" style={{ alignItems: "flex-end" }}>
        <h1 className="h1">Notifications</h1>
        <button type="button" className="btn btn-s btn-sm" disabled={!data?.unread} onClick={readAll}>Mark all as read</button>
      </div>
      <div className="tabs" role="tablist" aria-label="Notifications">
        {TABS.map((t) => (
          <span key={t.id} className={t.id === tab ? "on" : undefined}>
            <button type="button" role="tab" aria-selected={t.id === tab} onClick={() => router.replace(`/notifications?tab=${t.id}`)}>
              {t.label}{t.id === "unread" && data?.unread ? ` (${data.unread})` : ""}
            </button>
          </span>
        ))}
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
      {data && items.length === 0 && (
        <div className="box empty">
          <h2 className="h2">{tab === "unread" ? "All caught up" : "No notifications yet"}</h2>
          <p className="sm mut">Booking updates and reminders show up here.</p>
        </div>
      )}
      {groups.filter((g) => g.list.length).map((g) => (
        <section key={g.label} aria-label={g.label}>
          <div className="nt-day">{g.label}</div>
          {g.list.map((n) => <NotificationItem key={n.notificationId} item={n} role={user.role} onRead={read} />)}
        </section>
      ))}
    </div>
  );
}
