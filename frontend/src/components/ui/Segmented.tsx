"use client";
// Two-way switch (.seg) used for provider type (#19, #64), built on radio inputs for keyboard use.
type Props<T extends string> = { name: string; value: T | null; options: { value: T; label: string }[]; onChange: (v: T) => void };

export function Segmented<T extends string>({ name, value, options, onChange }: Props<T>) {
  return (
    <div className="seg" role="radiogroup" style={{ justifySelf: "start" }}>
      {options.map((o) => (
        <label key={o.value} style={{ cursor: "pointer" }}>
          <input
            type="radio"
            className="peer sr-only"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          <span className={`${value === o.value ? "on " : ""}inline-block peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--red)]`}>
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}
