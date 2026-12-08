"use client";
// Chips (.chip / .chip.on) for occasions, styles and handover options (#51, #61, #64). `single` keeps
// at most one chip on, for the listing's handover (pickup or delivery, DECISIONS 8 Dec 2026).
type Props = {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
  label: string;
  single?: boolean;
};

export function ChipGroup({ options, selected, onChange, label, single = false }: Props) {
  const toggle = (value: string, on: boolean) => {
    if (single) return on ? [] : [value];
    return on ? selected.filter((v) => v !== value) : [...selected, value];
  };
  return (
    <div className="row" role="group" aria-label={label} style={{ marginTop: 8 }}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            className={`chip${on ? " on" : ""}`}
            aria-pressed={on}
            onClick={() => onChange(toggle(o.value, on))}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const asOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));
