// Cancel and Save changes at the bottom of every profile tab (#59 to #64).
import { SubmitButton } from "@/components/ui/SubmitButton";

export function TabActions({ busy, disabled, onCancel }: { busy: boolean; disabled?: boolean; onCancel: () => void }) {
  return (
    <div className="row end">
      <button type="button" className="btn btn-l" onClick={onCancel}>
        Cancel
      </button>
      <SubmitButton busy={busy} busyLabel="Saving…" disabled={disabled}>
        Save changes
      </SubmitButton>
    </div>
  );
}
