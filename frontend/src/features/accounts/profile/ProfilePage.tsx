"use client";
// #59 to #74 Profile and settings (FR-005 to FR-009): tabs per role, saved (#65), save error (#66),
// unsaved changes dialog (#437), toast #381. Also the temporary landing page after login. Providers
// see it inside the provider sidebar (Side board, "Profile & settings"), so My listings, Add listing
// and Availability are one click away (decision of 6 Dec 2026).
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import { ROLE_LABELS } from "@/lib/options";
import { AdminShell } from "@/components/layout/AdminShell";
import { ProviderShell } from "@/components/layout/ProviderShell";
import { TopNav } from "@/components/layout/TopNav";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { BoutiqueTab } from "./BoutiqueTab";
import { LocationTab } from "./LocationTab";
import { MeasurementsTab } from "./MeasurementsTab";
import { PersonalTab } from "./PersonalTab";
import { PreferencesTab } from "./PreferencesTab";
import { ProfileSidebar } from "./ProfileSidebar";
import { SecurityTab } from "./SecurityTab";
import { TABS_BY_ROLE, type TabId, type TabProps } from "./types";

const BADGE = { CUSTOMER: "b-new", CLOTHING_PROVIDER: "b-go", ADMINISTRATOR: "b-in" } as const;

export function ProfilePage() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const tabs: readonly TabId[] = user ? TABS_BY_ROLE[user.role] : [];
  const requested = params.get("tab") as TabId | null;
  const tab: TabId = requested && tabs.includes(requested) ? requested : "personal";
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<TabId | null>(null);
  const [notice, setNotice] = useState<"saved" | "failed" | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const onDirty = useCallback((d: boolean) => setDirty(d), []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const open = (t: TabId) => {
    setDirty(false);
    setNotice(null);
    router.replace(`/profile?tab=${t}`, { scroll: false });
  };

  const tabProps: TabProps = {
    onDirty,
    onSaved: (t) => {
      setDirty(false);
      setNotice("saved");
      toast.show({ kind: t?.kind ?? "ok", title: t?.title ?? "Profile saved", text: t?.text ?? "Changes are live." });
    },
    onFailed: () => setNotice("failed"),
    onCancel: () => {
      setDirty(false);
      setNotice(null);
      setResetKey((k) => k + 1);
    },
  };

  if (!user) return null;

  const provider = user.role === "CLOTHING_PROVIDER";
  // Providers and administrators see Profile inside their left sidebar (DECISIONS 6 and 7 Dec 2026).
  const sidebar = provider || user.role === "ADMINISTRATOR";
  const page = (
    <>
      <div className={sidebar ? "pad" : "wrap sec-s"}>
        <div className="row sp">
          <div>
            <span className="kick">Account</span>
            <h1 className="h1" style={{ marginTop: 6 }}>
              Profile and settings
            </h1>
          </div>
          <span className={`bdg ${BADGE[user.role]}`}>{ROLE_LABELS[user.role]}</span>
        </div>
        {notice === "saved" && <Alert kind="ok" style={{ marginTop: 20 }}>Profile updated. Your changes are saved.</Alert>}
        {notice === "failed" && (
          <Alert kind="er" style={{ marginTop: 20 }}>
            We couldn&apos;t save your changes. Check the highlighted field and try again.
          </Alert>
        )}
        {/* Card column (340 px, the card's width) and the tab box filling the rest; auto-fit left an empty column on wide screens. */}
        <div className="grid grid-cols-1 md:grid-cols-[340px_1fr]" style={{ gap: 28, marginTop: 28, alignItems: "start" }}>
          <ProfileSidebar tabs={tabs} current={tab} onSelect={(t) => (t === tab ? null : dirty ? setPending(t) : open(t))} />
          <div className="card card-pr col" style={{ gap: 18 }} key={`${tab}-${resetKey}`}>
            {tab === "personal" && <PersonalTab {...tabProps} />}
            {tab === "boutique" && <BoutiqueTab {...tabProps} />}
            {tab === "location" && <LocationTab {...tabProps} />}
            {tab === "preferences" && <PreferencesTab {...tabProps} />}
            {tab === "measurements" && <MeasurementsTab {...tabProps} />}
            {tab === "security" && <SecurityTab />}
          </div>
        </div>
      </div>
      {pending && (
        <Dialog
          title="Discard your changes?"
          text="You have unsaved edits on this page."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          danger
          onCancel={() => setPending(null)}
          onConfirm={() => {
            open(pending);
            setPending(null);
          }}
        />
      )}
    </>
  );

  if (provider)
    return (
      <ProviderShell active="prof" mobileNav={<TopNav />}>
        {page}
      </ProviderShell>
    );
  if (sidebar) return <AdminShell active="profile">{page}</AdminShell>;
  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <TopNav />
      {page}
    </div>
  );
}
