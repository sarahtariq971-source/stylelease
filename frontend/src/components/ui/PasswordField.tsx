"use client";
// Password input with a show/hide button and, for new passwords, the strength bar (#19, #22, #35).
import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { passwordStrength } from "@/lib/validation";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  invalid?: boolean;
  help?: string;
  placeholder?: string;
  strength?: boolean;
  autoComplete: "current-password" | "new-password";
};

export function PasswordField({ label, value, onChange, error, invalid, help, placeholder, strength, autoComplete }: Props) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const meter = strength && value ? passwordStrength(value) : null;
  const message = error || meter?.label || help;

  return (
    <div className={`fld${error || invalid ? " err" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <span style={{ position: "relative", display: "block" }}>
        <input
          id={id}
          aria-describedby={message ? `${id}-msg` : undefined}
          className="in"
          type={shown ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error || invalid ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          style={{ paddingRight: 48 }}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 46, display: "grid", placeItems: "center", color: "var(--pr)", cursor: "pointer" }}
        >
          {shown ? <EyeOff size={20} strokeWidth={1.5} /> : <Eye size={20} strokeWidth={1.5} />}
        </button>
      </span>
      {meter && (
        <div className="bar">
          <i style={{ width: meter.width, background: meter.colour }} />
        </div>
      )}
      {message && (
        <span className="msg" id={`${id}-msg`}>
          {message}
        </span>
      )}
    </div>
  );
}
