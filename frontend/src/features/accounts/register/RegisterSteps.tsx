// Step bar of the registration boards: done steps green, current step red (#17, #18, #24); 4 = all done.
const STEPS = ["Choose role", "Your details", "Verify email"];

export function RegisterSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div className="steps" style={{ marginBottom: 28 }}>
      {STEPS.map((label, i) => (
        <span key={label} className={i + 1 < current ? "dn" : i + 1 === current ? "on" : ""} aria-current={i + 1 === current ? "step" : undefined}>
          {label}
        </span>
      ))}
    </div>
  );
}
