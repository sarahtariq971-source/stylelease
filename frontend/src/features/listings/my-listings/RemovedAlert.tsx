"use client";
// #271 removed with undo: the alert stays for 30 seconds and Undo restores the previous status.
import { useEffect, useState } from "react";

type Props = { name: string; onUndo: () => void; onExpire: () => void };

export function RemovedAlert({ name, onUndo, onExpire }: Props) {
  const [left, setLeft] = useState(30);

  useEffect(() => {
    if (left <= 0) return onExpire();
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, onExpire]);

  return (
    <div className="alert a-ok" role="status">
      <b>✓</b>
      <span>
        &ldquo;{name}&rdquo; was removed. It no longer appears in search.{" "}
        <button type="button" className="lnk" style={{ color: "inherit" }} onClick={onUndo}>
          Undo
        </button>{" "}
        ({left} s)
      </span>
    </div>
  );
}
