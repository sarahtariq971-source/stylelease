"use client";
// Clothing preferences (#51 onboarding, #61 profile): occasions, outfit types, colours, size, budget (D7).
import type { Preferences } from "@/lib/api/users";
import { BUDGETS, COLOURS, OCCASIONS, SIZES, STYLES } from "@/lib/options";
import { ChipGroup, asOptions } from "@/components/ui/ChipGroup";
import { SelectField } from "@/components/ui/Field";

type Props = { value: Preferences; onChange: (p: Preferences) => void; stylesLabel: string; showColours: boolean };

export function PreferencesFields({ value, onChange, stylesLabel, showColours }: Props) {
  const set = <K extends keyof Preferences>(key: K, v: Preferences[K]) => onChange({ ...value, [key]: v });

  return (
    <>
      <div>
        <b className="sm">Occasions</b>
        <ChipGroup label="Occasions" options={asOptions(OCCASIONS)} selected={value.occasions} onChange={(v) => set("occasions", v)} />
      </div>
      <div>
        <b className="sm">{stylesLabel}</b>
        <ChipGroup label={stylesLabel} options={asOptions(STYLES)} selected={value.styles} onChange={(v) => set("styles", v)} />
      </div>
      {showColours && (
        <div>
          <b className="sm">Colours you like</b>
          <div className="row" role="group" aria-label="Colours you like" style={{ marginTop: 8 }}>
            {COLOURS.map((c) => {
              const on = value.colours.includes(c.hex);
              return (
                <button
                  key={c.hex}
                  type="button"
                  className="sw"
                  aria-label={c.name}
                  aria-pressed={on}
                  title={c.name}
                  onClick={() => set("colours", on ? value.colours.filter((h) => h !== c.hex) : [...value.colours, c.hex])}
                  style={{ background: c.hex, cursor: "pointer", ...(on ? { outline: "2px solid var(--ink)", outlineOffset: 2 } : {}) }}
                />
              );
            })}
          </div>
        </div>
      )}
      <div className="g2">
        <SelectField label="Usual size" value={value.size ?? ""} options={SIZES} placeholder="Choose a size" onChange={(v) => set("size", v || null)} />
        <SelectField
          label={showColours ? "Rental budget per outfit" : "Budget per outfit"}
          value={value.budget ?? ""}
          options={BUDGETS}
          placeholder="Choose a budget"
          onChange={(v) => set("budget", v || null)}
        />
      </div>
    </>
  );
}

export const EMPTY_PREFERENCES: Preferences = { occasions: [], styles: [], colours: [], size: null, budget: null };
