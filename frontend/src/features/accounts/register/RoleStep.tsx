"use client";
// #17 Choose role: Customer or Clothing provider only; administrators never sign up (FR-002).
// Each card carries a decorative photo (DECISIONS 5 Dec 2026).
import { LookPhoto, type Look } from "@/components/ui/LookPhoto";
import { LOOKS } from "@/lib/looks";

type RegisterRole = "CUSTOMER" | "CLOTHING_PROVIDER";

const CARDS: { role: RegisterRole; badge: string; title: string; text: string; look: Look }[] = [
  {
    role: "CUSTOMER",
    badge: "Customer",
    title: "I want to rent outfits",
    text: "Customer · browse outfits, book and pay online, with a refundable deposit.",
    look: LOOKS.eid,
  },
  {
    role: "CLOTHING_PROVIDER",
    badge: "Clothing provider",
    title: "I want to lend my outfits",
    text: "For individual women and boutiques · list outfits, set prices and dates, manage rental requests.",
    look: LOOKS.detail,
  },
];

const SELECTED = { boxShadow: "inset 0 0 0 4px var(--sf),inset 0 0 0 5px var(--red)", borderColor: "var(--red)" };

export function RoleStep({ role, onChange, onContinue }: { role: RegisterRole; onChange: (r: RegisterRole) => void; onContinue: () => void }) {
  return (
    <>
      <div className="ctr">
        <span className="kick">Step 1 of 3</span>
        <h1 className="h1" style={{ marginTop: 8 }}>
          How will you use StyleLease?
        </h1>
        <p className="mut" style={{ marginTop: 8 }}>
          You can only pick one role per account. Admin accounts are created by the StyleLease team.
        </p>
        <div className="orn">
          <i />
        </div>
      </div>
      <div className="g2" style={{ marginTop: 32 }} role="radiogroup" aria-label="Account type">
        {CARDS.map((c) => {
          const on = role === c.role;
          return (
            <button
              key={c.role}
              type="button"
              role="radio"
              aria-checked={on}
              className="card"
              onClick={() => onChange(c.role)}
              style={{ textAlign: "left", color: "var(--ink)", padding: 28, cursor: "pointer", ...(on ? SELECTED : {}) }}
            >
              <LookPhoto look={c.look} shape="wide" sizes="(max-width: 760px) 100vw, 400px" position="center 25%" style={{ marginBottom: 20 }} />
              <span className={`bdg ${on ? "b-new" : "b-mu"}`}>{on ? "Selected" : c.badge}</span>
              <h2 className="h3" style={{ margin: "14px 0 8px" }}>
                {c.title}
              </h2>
              <p className="sm mut">{c.text}</p>
            </button>
          );
        })}
      </div>
      <div className="row end" style={{ marginTop: 28 }}>
        <button type="button" className="btn btn-p btn-wm" onClick={onContinue}>
          Continue
        </button>
      </div>
    </>
  );
}
