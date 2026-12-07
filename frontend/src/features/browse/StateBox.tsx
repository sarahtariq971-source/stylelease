// Empty and error states of M3 (#105 no results, #106 failed, #131 removed): a diamond, a heading,
// one line of text and the next step. The failed state tints the diamond red as on #106.
import type { ReactNode } from "react";

type Props = { title: string; text: string; failed?: boolean; big?: boolean; children?: ReactNode };

export function StateBox({ title, text, failed, big, children }: Props) {
  return (
    <div className="box empty" role={failed ? "alert" : undefined}>
      <span className="ei" style={failed ? { background: "var(--reds)" } : undefined} />
      <h2 className={big ? "h2" : "h3"} style={{ marginTop: 12 }}>{title}</h2>
      <p className="sm mut" style={{ maxWidth: "52ch" }}>{text}</p>
      {children}
    </div>
  );
}
