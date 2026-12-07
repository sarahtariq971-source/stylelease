"use client";
// #446 Report damage or a problem (either side, during the rental) and #447 Respond to the damage
// claim (the other side, D12). The kind of problem is kept at the start of the description.
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";

export const PROBLEMS = ["Item damaged", "Item not as described", "Missing pieces", "Something else"];

type ReportProps = { onCancel: () => void; onSend: (description: string) => void };

export function ReportDialog({ onCancel, onSend }: ReportProps) {
  const [problem, setProblem] = useState(PROBLEMS[0]);
  const [text, setText] = useState("");
  const ok = text.trim().length >= 10;
  return (
    <Dialog title="Report damage or a problem" text="Tell us what happened during the rental. Before and after photos help the admin decide."
      cancelLabel="Cancel" confirmLabel="Send report" danger onCancel={onCancel}
      onConfirm={() => ok && onSend(`${problem}: ${text.trim()}`)}>
      <div className="col" style={{ gap: 12, marginTop: 14 }}>
        <div className="fld">
          <label htmlFor="problem">Problem</label>
          <select id="problem" className="in" value={problem} onChange={(e) => setProblem(e.target.value)}>
            {PROBLEMS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className={`fld${text && !ok ? " err" : ""}`}>
          <label htmlFor="what">What happened?</label>
          <textarea id="what" className="in" maxLength={1900} value={text} onChange={(e) => setText(e.target.value)} />
          {text && !ok && <span className="msg">Write at least 10 characters</span>}
        </div>
      </div>
    </Dialog>
  );
}

export function RespondDialog({ code, onCancel, onSend }: { code: string; onCancel: () => void; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const ok = text.trim().length >= 5;
  return (
    <Dialog title="Respond to the damage claim" text={`Your response is shown to the admin reviewing dispute ${code}.`}
      cancelLabel="Cancel" confirmLabel="Send response" onCancel={onCancel} onConfirm={() => ok && onSend(text.trim())}>
      <div className={`fld${text && !ok ? " err" : ""}`} style={{ marginTop: 14 }}>
        <label htmlFor="side">Your side</label>
        <textarea id="side" className="in" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        {text && !ok && <span className="msg">Write at least 5 characters</span>}
      </div>
    </Dialog>
  );
}

// D-031 style dispute code from the damage report id (D21).
export const disputeCode = (id: number) => `D-${String(id).padStart(3, "0")}`;
