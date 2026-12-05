// Primary button that shows the designed busy state: spinner plus "…" label (#2, #23).
import type { CSSProperties, ReactNode } from "react";

type Props = {
  busy: boolean;
  busyLabel: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "submit" | "button";
  onClick?: () => void;
  style?: CSSProperties;
};

export function SubmitButton({ busy, busyLabel, children, className = "btn btn-p", disabled, type = "submit", onClick, style }: Props) {
  return (
    <button type={type} className={className} disabled={busy || disabled} onClick={onClick} style={style}>
      {busy ? (
        <>
          <span className="spin animate-spin" style={{ width: 18, height: 18, borderWidth: 2 }} />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
