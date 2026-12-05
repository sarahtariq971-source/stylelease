"use client";
// Six one-digit boxes for the email verification code (D3, #24): typing moves to the next box,
// Backspace on an empty box goes back, and pasting a whole code fills every box.
import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

type Props = { value: string; onChange: (code: string) => void; invalid?: boolean; length?: number };

export function CodeBoxes({ value, onChange, invalid, length = 6 }: Props) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const focus = (i: number) => boxes.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function put(i: number, typed: string) {
    const clean = typed.replace(/\D/g, "");
    if (!clean) return;
    const next = [...digits];
    clean.split("").slice(0, length - i).forEach((d, k) => (next[i + k] = d));
    onChange(next.join("").slice(0, length));
    focus(i + clean.length);
  }

  function key(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[i]) next[i] = "";
      else if (i > 0) {
        next[i - 1] = "";
        focus(i - 1);
      }
      onChange(next.join(""));
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  }

  function paste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    put(i, e.clipboardData.getData("text"));
  }

  return (
    <div className="code-boxes" role="group" aria-label="Verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          className={`in code-box${invalid ? " err" : ""}`}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          value={d}
          onChange={(e) => {
            // One new key in a filled box gives two characters: keep the newest. A full code
            // (phone autofill) keeps all six.
            const v = e.target.value.replace(/\D/g, "");
            put(i, v.length > 1 && v.length < length ? v.slice(-1) : v);
          }}
          onKeyDown={(e) => key(i, e)}
          onPaste={(e) => paste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
