// Inline alert from the States board: always an icon and words, never colour alone.
import type { CSSProperties, ReactNode } from "react";

type Props = { kind: "er" | "wa" | "ok" | "in"; children: ReactNode; style?: CSSProperties };

export function Alert({ kind, children, style }: Props) {
  return (
    <div className={`alert a-${kind}`} role={kind === "er" || kind === "wa" ? "alert" : "status"} style={style}>
      <b>{kind === "ok" ? "✓" : kind === "in" ? "i" : "!"}</b>
      <span>{children}</span>
    </div>
  );
}
