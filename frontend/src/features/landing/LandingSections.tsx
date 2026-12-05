// Lower sections of the Landing board (#75): how renting works, rental protection (in the band
// where the board's AI Studio sits, which is 8th semester) and the "For women and boutiques" banner.
import Link from "next/link";
import { LookPhoto } from "@/components/ui/LookPhoto";
import { LOOKS } from "@/lib/looks";

// Five steps of the rental flow, figure 5.7; "Find" no longer mentions filters or distance (Module 3).
const STEPS = [
  { title: "Find", text: "Browse outfits by occasion and open the one you love." },
  { title: "Request", text: "Pick dates and pickup or delivery. The provider accepts." },
  { title: "Pay", text: "Pay rent and a refundable deposit online." },
  { title: "Wear", text: "Photos are taken at handover to record condition." },
  { title: "Return", text: "Matching photos? Deposit back. Then leave a review." },
];

// Protections that Phase 1 builds: deposit (FR-046), condition photos (FR-049), reviews (FR-052, FR-053).
const PROMISES = [
  { title: "Refundable deposit", text: "Your deposit is held safely and returned when the outfit comes back as it left." },
  { title: "Photo-checked condition", text: "Before and after photos at handover and return settle any question fairly." },
  { title: "Real reviews", text: "Only customers who rented an outfit can rate it and its provider." },
];

function Heading({ kick, title }: { kick: string; title: string }) {
  return (
    <div className="sech">
      <span className="kick">{kick}</span>
      <h2 className="h2">{title}</h2>
      <div className="orn">
        <i />
      </div>
    </div>
  );
}

export function HowRenting() {
  return (
    <section className="sec">
      <div className="wrap">
        <Heading kick="How renting works" title="Five steps, start to return" />
        <div className="g5">
          {STEPS.map((s, i) => (
            <div key={s.title} className="box">
              <div className="kick">0{i + 1}</div>
              <b>{s.title}</b>
              <p className="sm mut">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RentalPromise() {
  return (
    <div className="band">
      <div className="gota" />
      <section className="sec">
        <div className="wrap trust">
          <LookPhoto look={LOOKS.jewel} shape="w" sizes="(max-width: 760px) 100vw, 480px" />
          <div>
            <span className="kick">Rent with confidence</span>
            <h2 className="h2" style={{ marginTop: 6 }}>
              Every rental is protected
            </h2>
            <div className="orn" style={{ marginLeft: 0 }}>
              <i />
            </div>
            <div className="col" style={{ gap: 14, marginTop: 8 }}>
              {PROMISES.map((p) => (
                <div key={p.title} className="card" style={{ padding: 20 }}>
                  <b>{p.title}</b>
                  <p className="sm mut">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function LendBanner({ href }: { href: string }) {
  return (
    <section style={{ position: "relative", background: "var(--sf)" }}>
      <div className="ajrak" />
      <div className="wrap sec" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 32, alignItems: "center" }}>
        <div className="g2" style={{ gap: 14, gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
          <LookPhoto look={LOOKS.garden} sizes="(max-width: 760px) 50vw, 300px" />
          <LookPhoto look={LOOKS.lilac} sizes="(max-width: 760px) 50vw, 300px" style={{ marginTop: 40 }} />
        </div>
        <div className="col" style={{ gap: 14 }}>
          <span className="kick">For women and boutiques</span>
          <h2 className="h1">That outfit in your cupboard can earn all year round.</h2>
          <p className="mut">List it in minutes with your own photos. You choose the price, dates and who rents it.</p>
          <div className="row">
            <Link href={href} className="btn btn-p">
              Start lending
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
