// The step bar of a rental (BookingRequest board, #177 to #181): request, provider accepts, pay,
// handover. Steps before `at` show as done.
const STEPS = ["Request", "Provider accepts", "Pay rent + deposit", "Handover"];

export function BookingSteps({ at }: { at: number }) {
  return (
    <div className="steps" style={{ marginTop: 16 }}>
      {STEPS.map((label, i) => (
        <span key={label} className={i < at ? "dn" : i === at ? "on" : undefined}>
          {label}
        </span>
      ))}
    </div>
  );
}
