"use client";
// Provider confirmations: #453 Mark as handed over, "Mark as returned", #454 Release the deposit and
// #447 Respond to a customer's report.
import type { Booking } from "@/lib/api/bookings";
import { pkr } from "@/lib/format";
import { Dialog } from "@/components/ui/Dialog";
import { disputeCode, RespondDialog } from "../shared/DamageDialogs";
import type { ProviderAsk } from "./ProviderActions";

type Props = { ask: ProviderAsk; booking: Booking; onCancel: () => void; onConfirm: (response?: string) => void };

export function ProviderDialogs({ ask, booking: b, onCancel, onConfirm }: Props) {
  const before = b.photos.filter((p) => p.type === "BEFORE").length;
  const after = b.photos.filter((p) => p.type === "AFTER").length;
  if (ask === "respond" && b.damage)
    return <RespondDialog code={disputeCode(b.damage.damageId)} onCancel={onCancel} onSend={(text) => onConfirm(text)} />;
  if (ask === "handover")
    return <Dialog title="Mark as handed over?" cancelLabel="Cancel" confirmLabel="Mark handed over" onCancel={onCancel} onConfirm={() => onConfirm()}
      text={`${before} before photo${before === 1 ? " is" : "s are"} saved. The rental becomes active now.`} />;
  if (ask === "returned")
    return <Dialog title="Mark as returned?" cancelLabel="Cancel" confirmLabel="Mark returned" onCancel={onCancel} onConfirm={() => onConfirm()}
      text={`${after} return photo${after === 1 ? " is" : "s are"} saved. Next, compare them with the handover photos.`} />;
  return <Dialog title="Release the deposit?" cancelLabel="Cancel" confirmLabel="Release deposit" onCancel={onCancel} onConfirm={() => onConfirm()}
    text={`You confirm the outfit came back in the same condition. ${pkr(b.payment?.depositAmount ?? b.amounts.deposit)} goes back to ${b.customer.shortName}.`} />;
}
