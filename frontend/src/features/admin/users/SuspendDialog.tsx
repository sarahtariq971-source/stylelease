"use client";
// #457 Suspend: the reason is required; it is sent to the user as a notification (D18).
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";

type Props = { name: string; liveListings: number; onCancel: () => void; onSuspend: (reason: string) => void };

export function SuspendDialog({ name, liveListings, onCancel, onSuspend }: Props) {
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const ok = reason.trim().length >= 5;
  const listings = liveListings === 1 ? "their listing is" : `their ${liveListings} listings are`;
  return (
    <Dialog title={`Suspend ${name}?`} danger cancelLabel="Cancel" confirmLabel="Suspend" onCancel={onCancel}
      text={`They can’t log in${liveListings ? ` and ${listings} hidden` : ""}. Active rentals continue.`}
      onConfirm={() => (ok ? onSuspend(reason.trim()) : setTried(true))}>
      <div className={`fld${tried && !ok ? " err" : ""}`} style={{ marginTop: 14 }}>
        <label htmlFor="suspend-reason">Reason (logged, sent to user)</label>
        <textarea id="suspend-reason" className="in" maxLength={500} value={reason}
          placeholder="Repeated duplicate listings after warning." onChange={(e) => setReason(e.target.value)} />
        {tried && !ok && <span className="msg">Write a reason of at least 5 characters</span>}
      </div>
    </Dialog>
  );
}
