// #262 New provider: three steps to the first booking. The board's AI hint under "List your first
// outfit" is 8th semester and left out. "Set pickup address" is done once the profile has one.
import Link from "next/link";

const BADGE = { done: ["b-ok", "Done"], next: ["b-new", "Next"], later: ["b-mu", "Later"] } as const;

function Step({ href, state, title }: { href: string; state: keyof typeof BADGE; title: string }) {
  const [cls, word] = BADGE[state];
  return (
    <Link href={href} className="box" style={{ textDecoration: "none", color: "var(--ink)", borderColor: state === "next" ? "var(--red)" : undefined }}>
      <span className={`bdg ${cls}`}>{word}</span>
      <b style={{ display: "block", marginTop: 8 }}>{title}</b>
    </Link>
  );
}

export function GetStarted({ hasPickupAddress }: { hasPickupAddress: boolean }) {
  return (
    <div className="card col" style={{ gap: 16, padding: 28 }}>
      <span className="kick">Get started</span>
      <h2 className="h2">Three steps to your first booking</h2>
      <div className="g3">
        <Step href="/profile" state="done" title="Create your account" />
        <Step href="/provider/listings/new" state="next" title="List your first outfit" />
        <Step href="/profile" state={hasPickupAddress ? "done" : "later"} title="Set pickup address" />
      </div>
      <Link href="/provider/listings/new" className="btn btn-p" style={{ alignSelf: "flex-start" }}>Add your first outfit</Link>
    </div>
  );
}
