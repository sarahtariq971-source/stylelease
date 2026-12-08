"use client";
// #234 Bell with the unread dot and a dropdown of the latest notifications, "Mark all read" and
// "See all notifications". Escape or a click outside closes it.
import { Bell as BellIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { notificationsApi, type AppNotification } from "@/lib/api/notifications";
import { useAuth } from "@/lib/auth/useAuth";
import { NotificationItem } from "./NotificationItem";
import { useUnread } from "./useUnread";

export function Bell() {
  const { user } = useAuth();
  const { unread, refresh } = useUnread();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    notificationsApi.list("all").then((d) => setItems(d.items.slice(0, 4)), () => setItems([]));
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", close);
    return () => (window.removeEventListener("mousedown", close), window.removeEventListener("keydown", close));
  }, [open]);

  async function readAll() {
    await notificationsApi.readAll();
    setItems((list) => list && list.map((n) => ({ ...n, isRead: true })));
    refresh();
  }

  if (!user) return null;
  return (
    <div className="bell" ref={box}>
      {/* The board's unread dot (#234); the number is in the label and on the Unread tab. */}
      <button type="button" className={`ib${unread ? " dot" : ""}`} style={{ border: 0 }} aria-expanded={open} onClick={() => setOpen((o) => !o)}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <BellIcon size={20} strokeWidth={1.5} />
      </button>
      {open && (
        <div className="bell-menu" role="dialog" aria-label="Notifications">
          <div className="row sp" style={{ padding: "12px 14px", borderBottom: "1px solid var(--bd)" }}>
            <b>Notifications</b>
            <button type="button" className="btn btn-l xs" disabled={!unread} onClick={readAll}>Mark all read</button>
          </div>
          {items === null && <div className="sk" style={{ margin: 14, width: "70%" }} />}
          {items?.length === 0 && <p className="sm mut" style={{ padding: 14 }}>You’re all caught up.</p>}
          {items?.map((n) => <NotificationItem key={n.notificationId} item={n} role={user.role} compact onRead={() => undefined} />)}
          <Link href="/notifications" className="btn btn-l" style={{ display: "block", textAlign: "center", padding: 12 }} onClick={() => setOpen(false)}>
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
