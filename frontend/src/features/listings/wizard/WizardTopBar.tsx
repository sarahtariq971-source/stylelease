"use client";
// Top bar of the listing wizard: back to My listings, when the draft was last saved, Save draft.
import Link from "next/link";
import { useEffect, useState } from "react";

function savedLabel(savedAt: number, now: number) {
  const minutes = Math.floor((now - savedAt) / 60000);
  if (minutes < 1) return "Draft saved just now";
  return `Draft saved ${minutes} min ago`;
}

type Props = { savedAt: number | null; canSaveDraft: boolean; busy: boolean; onSaveDraft: () => void };

export function WizardTopBar({ savedAt, canSaveDraft, busy, onSaveDraft }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="topb">
      <Link href="/provider/listings" className="btn btn-l">
        ← My listings
      </Link>
      {canSaveDraft && (
        <div className="row">
          {savedAt && <span className="xs mut">{savedLabel(savedAt, Math.max(now, savedAt))}</span>}
          <button type="button" className="btn btn-s btn-sm" disabled={busy} onClick={onSaveDraft}>
            Save draft
          </button>
        </div>
      )}
    </div>
  );
}
