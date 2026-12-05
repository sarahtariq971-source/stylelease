// "How to measure" box beside #52. The board's illustration area holds short written steps,
// because the project uses no stock or generated images.
const STEPS = [
  ["Height", "Stand straight against a wall, without shoes."],
  ["Bust", "Around the fullest part of the chest."],
  ["Waist", "Around the narrowest part, above the navel."],
  ["Hips", "Around the fullest part of the hips."],
];

export function MeasureGuide() {
  return (
    <div className="box col">
      <b>How to measure</b>
      <div className="ph free" style={{ minHeight: 260, placeItems: "stretch", textAlign: "left", padding: 28 }}>
        <dl className="col" style={{ gap: 10, margin: 0 }}>
          {STEPS.map(([name, text]) => (
            <div key={name}>
              <dt className="sm" style={{ color: "var(--ink)", fontWeight: 500 }}>
                {name}
              </dt>
              <dd className="xs" style={{ margin: 0 }}>
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="xs mut">Measure over light clothing. Keep the tape level and snug, not tight.</p>
    </div>
  );
}
