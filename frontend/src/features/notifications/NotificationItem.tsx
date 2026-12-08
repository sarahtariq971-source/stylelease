"use client";
// One notification row (#229): icon, title, message, time and the action button; unread rows carry
// the red edge. Opening the action marks the notification as read.
import { Bell, Check, Clock, Star, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { AppNotification } from "@/lib/api/notifications";
import type { Role } from "@/lib/api/auth";
import { ago, notice, type Tone } from "./notice";

const ICONS: Record<Tone, typeof Check> = { ok: Check, wa: Clock, er: TriangleAlert, star: Star, in: Bell };

type Props = { item: AppNotification; role: Role; compact?: boolean; onRead: (id: number) => void };

export function NotificationItem({ item, role, compact, onRead }: Props) {
  const n = notice(item, role);
  const Icon = ICONS[n.tone];
  return (
    <div className={`nt${item.isRead ? "" : " un"}${compact ? " sm" : ""}`}>
      <span className={`nt-i t-${n.tone}`} aria-hidden><Icon size={18} strokeWidth={1.5} /></span>
      <div className="col" style={{ minWidth: 0, gap: 2 }}>
        <b className="sm">{n.title}</b>
        {!compact && <p className="sm mut">{item.message}</p>}
        <span className="xs mut">{ago(item.sentDate)}</span>
        {!item.isRead && <span className="sr-only">Unread.</span>}
      </div>
      {n.action && !compact && (
        <Link href={n.action.href} className="btn btn-l" onClick={() => !item.isRead && onRead(item.notificationId)}>{n.action.label}</Link>
      )}
      {!n.action && !item.isRead && !compact && (
        <button type="button" className="btn btn-l" onClick={() => onRead(item.notificationId)}>Mark read</button>
      )}
    </div>
  );
}
