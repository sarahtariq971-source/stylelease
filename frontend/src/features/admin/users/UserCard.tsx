"use client";
// #326, #328 User detail beside the list: profile, counts and suspend (#457) or reactivate. Role
// changes (#327) and the reset password link are left out (DECISIONS 8 Dec 2026). An administrator's own
// account and other administrators are read-only here (F19).
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminUsersApi, type AdminUserDetail } from "@/lib/api/adminUsers";
import { initials } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth/useAuth";
import { displayName, joined, maskedPhone } from "./userLabels";
import { SuspendDialog } from "./SuspendDialog";

type Props = { user: AdminUserDetail; onChanged: (user: AdminUserDetail) => void; onSuspended: (user: AdminUserDetail) => void };

export function UserCard({ user: u, onChanged, onSuspended }: Props) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const locked = u.role === "ADMINISTRATOR" || u.userId === me?.userId;
  const name = displayName(u);

  async function run(action: () => Promise<AdminUserDetail>, done: (r: AdminUserDetail) => void) {
    setBusy(true);
    try {
      done(await action());
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Action failed", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="card col" style={{ gap: 14 }} aria-label={`Manage ${name}`}>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <span className="av av-l" aria-hidden>{initials(name)}</span>
        <div style={{ minWidth: 0 }}>
          <b>{name}</b>
          <div className="xs mut">{u.email} · {maskedPhone(u.phone)}</div>
          <div className="xs mut">Joined {joined(u.registeredDate)}{u.location || u.city ? ` · ${u.location || u.city}` : ""}</div>
        </div>
      </div>
      <dl className="kv">
        <dt>Rentals as customer</dt><dd>{u.rentalsAsCustomer}</dd>
        <dt>Listings</dt><dd>{u.listings}</dd>
        <dt>Reports against</dt><dd>{u.reportsAgainst}</dd>
      </dl>
      {!locked && (
        <>
          <div className="hr" />
          {u.accountStatus === "SUSPENDED" ? (
            <button type="button" className="btn btn-s btn-sm" disabled={busy}
              onClick={() => run(() => adminUsersApi.reactivate(u.userId), (r) => {
                toast.show({ kind: "ok", title: "User reactivated", text: `${name} can log in again.` });
                onChanged(r);
              })}>
              Reactivate account
            </button>
          ) : (
            <button type="button" className="btn btn-sm" disabled={busy || u.accountStatus !== "ACTIVE"}
              style={{ border: "1px solid var(--er)", color: "var(--er)" }} onClick={() => setAsking(true)}>
              Suspend account
            </button>
          )}
        </>
      )}
      {asking && (
        <SuspendDialog name={name} liveListings={u.liveListings} onCancel={() => setAsking(false)}
          onSuspend={(reason) => (setAsking(false), run(() => adminUsersApi.suspend(u.userId, reason), onSuspended))} />
      )}
    </aside>
  );
}
