"use client";
// The unread count for the bell and the sidebar (#234). It refreshes every minute, and at once when
// a page marks notifications as read (the "sl-notifications" event).
import { useCallback, useEffect, useState } from "react";
import { notificationsApi } from "@/lib/api/notifications";

export function useUnread() {
  const [unread, setUnread] = useState(0);
  const refresh = useCallback(() => {
    notificationsApi.list("unread").then((d) => setUnread(d.unread), () => undefined);
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener("sl-notifications", refresh);
    return () => (clearInterval(timer), window.removeEventListener("sl-notifications", refresh));
  }, [refresh]);
  return { unread, refresh };
}
