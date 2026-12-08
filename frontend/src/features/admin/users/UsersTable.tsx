"use client";
// #325 user table and pager. The selected user's row is tinted, as on the User detail board (#326).
import type { AdminUserPage } from "@/lib/api/adminUsers";
import { initials } from "@/components/ui/Avatar";
import { displayName, joined, roleBadge, STATUS_BADGE } from "./userLabels";

type Props = { data: AdminUserPage; selected: number | null; onManage: (id: number) => void; onPage: (page: number) => void };

const PAGE_SIZE = 10;

export function UsersTable({ data, selected, onManage, onPage }: Props) {
  const from = (data.page - 1) * PAGE_SIZE + 1;
  const to = from + data.items.length - 1;
  return (
    <>
      <div className="tw">
        <table className="tbl">
          <thead>
            <tr><th>User</th><th>Role</th><th>City</th><th>Joined</th><th>Rentals</th><th>Status</th><th aria-label="Manage" /></tr>
          </thead>
          <tbody>
            {data.items.map((u) => {
              const role = roleBadge(u);
              const status = STATUS_BADGE[u.accountStatus];
              return (
                <tr key={u.userId} style={{ background: u.userId === selected ? "var(--reds)" : "transparent" }}>
                  <td>
                    <div className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
                      <span className="av" aria-hidden>{initials(displayName(u))}</span>
                      <div><b>{displayName(u)}</b><div className="xs mut">{u.email}</div></div>
                    </div>
                  </td>
                  <td><span className={`bdg ${role.cls}`}>{role.label}</span></td>
                  <td>{u.city ?? "—"}</td>
                  <td className="xs">{joined(u.registeredDate)}</td>
                  <td className="n">{u.role === "ADMINISTRATOR" ? "—" : u.rentals}</td>
                  <td><span className={`bdg ${status.cls}`}>{status.label}</span></td>
                  <td>
                    <button type="button" className="btn btn-l xs" onClick={() => onManage(u.userId)}
                      aria-label={`Manage ${displayName(u)}`}>
                      Manage
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="row sp xs mut" style={{ marginTop: 12 }}>
        <span>Showing {from}–{to} of {data.total.toLocaleString("en-US")}</span>
        {data.pages > 1 && (
          <div className="row" style={{ gap: 6 }}>
            {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={`chip${p === data.page ? " on" : ""}`} aria-current={p === data.page ? "page" : undefined}
                onClick={() => onPage(p)}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
