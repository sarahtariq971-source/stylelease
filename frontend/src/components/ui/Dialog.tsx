"use client";
// Dialogs from the Modals board (#431 to #437): centred on web, bottom sheet on mobile,
// Escape closes, focus starts on the first button.
import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  title: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  children?: ReactNode;
};

export function Dialog({ title, text, cancelLabel, confirmLabel, danger, onCancel, onConfirm, children }: Props) {
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="scrim fixed inset-0 z-[60] max-md:items-end max-md:p-0"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
      style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="h3" style={{ marginBottom: 8 }}>
          {title}
        </h3>
        <p className="sm mut">{text}</p>
        {children}
        <div className="row end" style={{ marginTop: 20 }}>
          <button ref={first} type="button" className="btn btn-l" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${danger ? "btn-d" : "btn-p"}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
