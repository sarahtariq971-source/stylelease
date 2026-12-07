// Step bar of the listing wizard (#277 to #287 without the 8th-semester AI step): steps already
// reached can be opened again by clicking them.
export const STEPS = ["Photos", "Details", "Price & dates", "Review"];

type Props = { at: number; reached: number; onOpen: (step: number) => void };

export function WizardSteps({ at, reached, onOpen }: Props) {
  return (
    <div className="steps">
      {STEPS.map((label, i) => (
        <span key={label} className={i < at ? "dn" : i === at ? "on" : undefined}>
          {i <= reached && i !== at ? (
            <button type="button" onClick={() => onOpen(i)}>
              {label}
            </button>
          ) : (
            label
          )}
        </span>
      ))}
    </div>
  );
}
