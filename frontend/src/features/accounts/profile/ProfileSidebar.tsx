"use client";
// Left card of the profile board (#59, #64): photo, name, email, change photo (D2) and the tab menu.
import { useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { TAB_LABELS, type TabId } from "./types";

type Props = { tabs: readonly TabId[]; current: TabId; onSelect: (t: TabId) => void };

export function ProfileSidebar({ tabs, current, onSelect }: Props) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  if (!user) return null;

  async function upload(picked: File | undefined) {
    if (!picked) return;
    setUploading(true);
    try {
      setUser(await usersApi.uploadPhoto(picked));
      toast.show({ kind: "ok", title: "Profile saved", text: "Your new photo is live." });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      toast.show({ kind: "er", title: "Photo not saved", text: err.message });
    } finally {
      setUploading(false);
      if (file.current) file.current.value = "";
    }
  }

  return (
    <div className="card card-pr col md:max-w-[340px]" style={{ gap: 14, padding: 20 }}>
      {/* Left-aligned header: photo beside the name and email (Khadija, 7 Dec 2026). */}
      <div className="row" style={{ flexWrap: "nowrap", gap: 14 }}>
        <Avatar user={user} large />
        <div style={{ minWidth: 0 }}>
          <b>
            {user.name}
            {user.boutiqueName ? ` · ${user.boutiqueName}` : ""}
          </b>
          <div className="xs mut" style={{ overflowWrap: "anywhere" }}>{user.email}</div>
        </div>
      </div>
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => upload(e.target.files?.[0])}
      />
      <SubmitButton type="button" busy={uploading} busyLabel="Uploading…" className="btn btn-s btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => file.current?.click()}>
        Change photo
      </SubmitButton>
      <div className="hr" style={{ width: "100%" }} />
      <nav className="col" style={{ gap: 0, width: "100%" }} aria-label="Profile sections">
        {tabs.map((t) => {
          const on = t === current;
          return (
            <button
              key={t}
              type="button"
              aria-current={on ? "page" : undefined}
              className="pnav-i"
              onClick={() => onSelect(t)}
            >
              {TAB_LABELS[t]}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
