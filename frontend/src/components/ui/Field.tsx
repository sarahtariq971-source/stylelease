// Labelled input with help or error message (.fld / .in / .msg from the boards).
// The input is named by its label only; the message is linked with aria-describedby.
import { cloneElement, isValidElement, useId, type InputHTMLAttributes, type ReactElement, type ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  // Red border without a message, as #4 shows on both login fields.
  invalid?: boolean;
  help?: string;
  children?: ReactNode;
};

export function Field({ label, error, invalid, help, children, className, ...input }: Props) {
  const id = useId();
  const message = error || help;
  const bad = Boolean(error) || invalid;
  const a11y = { id, "aria-invalid": bad || undefined, "aria-describedby": message ? `${id}-msg` : undefined };
  return (
    <div className={`fld${bad ? " err" : ""}${className ? ` ${className}` : ""}`}>
      <label htmlFor={id}>{label}</label>
      {isValidElement(children) ? (
        cloneElement(children as ReactElement<Record<string, unknown>>, a11y)
      ) : (
        <input className="in" {...input} {...a11y} />
      )}
      {message && (
        <span className="msg" id={`${id}-msg`}>
          {message}
        </span>
      )}
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
};

export function SelectField({ label, value, options, onChange, error, placeholder }: SelectProps) {
  const id = useId();
  return (
    <div className={`fld${error ? " err" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className="in" value={value} onChange={(e) => onChange(e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      {error && <span className="msg">{error}</span>}
    </div>
  );
}
