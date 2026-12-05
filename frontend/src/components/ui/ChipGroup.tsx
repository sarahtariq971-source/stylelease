"use client";
// Multi-select chips (.chip / .chip.on) for occasions, styles and handover options (#51, #61, #64).
type Props = { options: { value: string; label: string }[]; selected: string[]; onChange: (next: string[]) => void; label: string };

export function ChipGroup({ options, selected, onChange, label }: Props) {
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
            onClick={() => onChange(on ? selected.filter((v) => v !== o.value) : [...selected, o.value])}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const asOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));
