"use client";
// #325 to #334 Users and roles (F19, FR-059, UC-09): search by name, email or phone, filter
// by role and status, manage one user in the card beside the list, export the filtered list as CSV.
import { Search, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ApiError, downloadFile } from "@/lib/api/client";
import { adminUsersApi, filterQuery, type AdminUserDetail, type AdminUserPage, type UserFilters } from "@/lib/api/adminUsers";
import { Alert } from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { UserCard } from "./UserCard";
import { UsersTable } from "./UsersTable";
import { displayName } from "./userLabels";

const EMPTY: UserFilters = { q: "", role: "", status: "" };

export function UsersPage() {
  const toast = useToast();
  const [filters, setFilters] = useState<UserFilters>(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUserPage | null>(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<AdminUserDetail | null>(null);
  const [suspended, setSuspended] = useState<AdminUserDetail | null>(null);

  const load = useCallback(() => {
    adminUsersApi.list(filters, page).then((d) => (setData(d), setError("")), (err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [filters, page]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const set = (changes: Partial<UserFilters>) => (setFilters((f) => ({ ...f, ...changes })), setPage(1));

  function manage(id: number) {
    adminUsersApi.get(id).then(setPicked, (err) => {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Couldn’t open user", text: err.message });
    });
  }

  function changed(user: AdminUserDetail) {
    setPicked(user);
    load();
  }

  function onSuspended(user: AdminUserDetail) {
    changed(user);
    setSuspended(user);
    toast.show({
      kind: "ok", title: "User suspended", text: user.liveListings ? "Their listings are hidden." : "They can’t log in.",
      action: { label: "Undo", run: () => adminUsersApi.reactivate(user.userId).then((r) => (changed(r), setSuspended(null))) },
    });
  }

  async function exportCsv() {
    try {
      await downloadFile(`/admin/users/export.csv?${filterQuery(filters)}`, "stylelease-users.csv");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Export failed", text: err.message });
    }
  }

  const empty = data !== null && data.items.length === 0;
  return (
    <div className="pad col" style={{ gap: 20 }}>
      <div className="row sp">
        <h1 className="h1">Users and roles</h1>
        <button type="button" className="btn btn-s btn-sm" onClick={exportCsv}>Export CSV</button>
      </div>
      {suspended && suspended.accountStatus === "SUSPENDED" && (
        <Alert kind="ok">
          {displayName(suspended)} is suspended.{suspended.liveListings ? ` Their ${suspended.liveListings === 1 ? "listing is" : `${suspended.liveListings} listings are`} hidden and they` : " They"} can’t log in. Logged to activity.
        </Alert>
      )}
      <div className="row">
        <label className="srch" style={{ maxWidth: 360, flex: "1 1 220px" }}>
          <Search size={20} strokeWidth={1.5} aria-hidden />
          <input type="search" placeholder="Search by name, email or phone" aria-label="Search by name, email or phone"
            value={filters.q} onChange={(e) => set({ q: e.target.value })} style={{ all: "unset", flex: 1, color: "var(--ink)" }} />
        </label>
        <select className="in" style={{ width: "auto", minHeight: 44 }} aria-label="Filter by role" value={filters.role}
          onChange={(e) => set({ role: e.target.value as UserFilters["role"] })}>
          <option value="">All roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="CLOTHING_PROVIDER">Clothing provider</option>
          <option value="ADMINISTRATOR">Administrator</option>
        </select>
        <select className="in" style={{ width: "auto", minHeight: 44 }} aria-label="Filter by status" value={filters.status}
          onChange={(e) => set({ status: e.target.value as UserFilters["status"] })}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="PENDING_VERIFICATION">Not verified</option>
        </select>
      </div>
      {error && <Alert kind="er">{error}</Alert>}
      {/* The table takes the row; the card sits beside it when there is room, else below at one
          column's width, as on the User detail board (#326, #331). */}
      <div className="row" style={{ gap: 24, alignItems: "flex-start" }}>
        <div style={{ flex: "2 1 704px", minWidth: 0 }}>
          {data === null && !error && <div className="sk" style={{ width: "50%" }} />}
          {empty && (
            <div className="box empty">
              <div className="ei"><Users size={24} strokeWidth={1.5} aria-hidden /></div>
              <h2 className="h3">{filters.q.trim() ? `No users match "${filters.q.trim()}"` : "No users match these filters"}</h2>
              <p className="mut">Check the spelling or clear the filters.</p>
              <button type="button" className="btn btn-s btn-sm" onClick={() => set(EMPTY)}>Clear search</button>
            </div>
          )}
          {data && !empty && (
            <UsersTable data={data} selected={picked?.userId ?? null} onManage={manage} onPage={setPage} />
          )}
        </div>
        {picked && (
          <div style={{ flex: "0 1 466px", minWidth: 0 }}>
            <UserCard key={`${picked.userId}-${picked.accountStatus}`} user={picked} onChanged={changed} onSuspended={onSuspended} />
          </div>
        )}
      </div>
    </div>
  );
}
