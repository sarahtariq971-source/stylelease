// /api/notifications calls (FR-056, FR-057): the signed-in user's own notifications.
import { api } from "./client";

export type NotificationTab = "all" | "unread" | "bookings" | "reminders";
export type AppNotification = { notificationId: number; type: string; message: string; sentDate: string; isRead: boolean; bookingId: number | null };
export type NotificationList = { items: AppNotification[]; unread: number };

export const notificationsApi = {
  list: (tab: NotificationTab = "all") => api<NotificationList>(`/notifications?tab=${tab}`),
  read: (id: number) => api<{ unread: number }>(`/notifications/${id}/read`, { method: "POST" }),
  readAll: () => api<{ unread: number }>("/notifications/read-all", { method: "POST" }),
};
