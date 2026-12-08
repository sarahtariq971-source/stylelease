// #367 to #370 one report: the four tiles, the bar chart (first bar in red, as on the board) and the
// table. The board's "sample data" tag is left out because the numbers are real.
import type { Report } from "@/lib/api/adminReports";

export function ReportView({ report: r }: { report: Report }) {
  const top = Math.max(1, ...r.bars.map((b) => b.value));
  return (
    <>
      <div className="g4">
        {r.stats.map((s) => (
          <div key={s.label} className="stat"><span className="xs mut caps">{s.label}</span><div className="v">{s.value}</div><span className="xs mut">{s.note}</span></div>
        ))}
      </div>
      <section className="box">
        <h2 className="h3">{r.chartTitle}</h2>
        <div style={{ marginTop: 14 }} role="list" aria-label={r.chartTitle}>
          {r.bars.length === 0 && <p className="sm mut">Nothing to show for this range.</p>}
          {r.bars.map((b, i) => (
            <div key={b.label} className="hb" role="listitem">
              <span>{b.label}</span>
              <div style={{ background: "var(--alt)" }}>
                <i style={{ width: `${Math.round((b.value / top) * 100)}%`, background: i === 0 ? "var(--red)" : "var(--pr)" }} />
              </div>
              <b className="n" style={{ textAlign: "right" }}>{b.value.toLocaleString("en-US")}</b>
            </div>
          ))}
        </div>
      </section>
      {r.rows.length > 0 && (
        <div className="tw">
          <table className="tbl">
            <thead><tr>{r.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {r.rows.map((row, i) => (
                <tr key={i}>{row.map((c, j) => <td key={j} className={j === row.length - 1 && /^[\d,—]+$/.test(c) ? "n" : undefined}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
