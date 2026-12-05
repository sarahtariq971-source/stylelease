"use client";
// Toasts from the Toasts board (#379 to #386): top-right on web, top-centre on mobile, below the
// header so a toast that stays open never covers the navigation.
// Success and info hide after 5 seconds; errors and warnings stay until closed (F1).
import { X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Kind = "ok" | "er" | "in" | "wa";
type Toast = { id: number; kind: Kind; title: string; text: string; action?: { label: string; run: () => void } };
type Show = (t: Omit<Toast, "id">) => number;

const ToastContext = createContext<{ show: Show; close: (id: number) => void } | null>(null);
const ICON: Record<Kind, string> = { ok: "✓", er: "!", in: "i", wa: "!" };
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const close = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback<Show>(
    (t) => {
      const id = nextId++;
      setToasts((all) => [...all.slice(-2), { ...t, id }]);
      if (t.kind === "ok" || t.kind === "in") setTimeout(() => close(id), 5000);
      return id;
    },
    [close],
  );
  const value = useMemo(() => ({ show, close }), [show, close]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed top-24 right-4 z-[70] flex flex-col gap-3 max-md:right-auto max-md:left-1/2 max-md:-translate-x-1/2 max-md:w-[calc(100%-32px)]"
        aria-live="polite"
        style={{ fontFamily: "var(--fs)", color: "var(--ink)" }}
      >
        {toasts.map((t) => (
          <div key={t.id} className={`toast t-${t.kind}`} role="status">
            <span className="ti">{ICON[t.kind]}</span>
            <div>
              <b>{t.title}</b>
              {t.text}
              {t.action && (
                <div style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn btn-l xs"
                    onClick={() => {
                      t.action?.run();
                      close(t.id);
                    }}
                  >
                    {t.action.label}
                  </button>
                </div>
              )}
            </div>
            <button type="button" className="x" aria-label="Close" onClick={() => close(t.id)}>
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
