"use client";
// #448 "Report this listing" (FR-063, D13): signed-in customers choose a reason; the outfit is then
// hidden while the admin team reviews it. The board has the dialog only, so the link sits under the
// provider card.
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { adminListingsApi, REPORT_REASONS, type ReportReason } from "@/lib/api/adminListings";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";

export function ReportListing({ listingId }: { listingId: number }) {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!reason) return setTried(true);
    try {
      await adminListingsApi.report(listingId, reason);
      setAsking(false);
      setSent(true);
      toast.show({ kind: "ok", title: "Report sent", text: "Thank you. The admin team will review this outfit." });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setAsking(false);
      toast.show({ kind: "er", title: "Couldn’t send report", text: err.message });
    }
  }

  if (sent) return <p className="xs mut">You reported this outfit. The admin team is reviewing it.</p>;
  return (
    <>
      <button type="button" className="btn btn-l xs" style={{ alignSelf: "flex-start" }} onClick={() => setAsking(true)}>
        Report this listing
      </button>
      {asking && (
        <Dialog title="Report this listing" danger cancelLabel="Cancel" confirmLabel="Send report" onCancel={() => setAsking(false)}
          text="Reports are reviewed by the StyleLease admin team. The provider won’t see your name." onConfirm={send}>
          <div className="col" role="radiogroup" aria-label="Reason" style={{ gap: 8, marginTop: 12 }}>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="chk">
                <input type="radio" name="report-reason" checked={reason === r} onChange={() => setReason(r)} />
                {r}
              </label>
            ))}
            {tried && !reason && <span className="xs" style={{ color: "var(--er)" }}>Choose a reason</span>}
          </div>
        </Dialog>
      )}
    </>
  );
}
