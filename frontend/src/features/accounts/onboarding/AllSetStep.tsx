// #53 All set. The outfit count and the match and colour buttons are 8th-semester features, so the
// card links to the profile, the temporary landing page (DECISIONS 4 Dec 2026).
// Three outfit photos sit above the heading (decorative, DECISIONS 5 Dec 2026).
import Link from "next/link";
import { LookPhoto } from "@/components/ui/LookPhoto";
import { HOME_PATH } from "@/lib/auth/useAuth";
import { LOOKS } from "@/lib/looks";

const PHOTOS = [LOOKS.kurtaPink, LOOKS.formalRed, LOOKS.mehndi];

export function AllSetStep({ firstName }: { firstName: string }) {
  return (
    <div className="card ctr" style={{ marginTop: 32, padding: "40px 28px 56px" }}>
      <div className="g3" style={{ gap: 12, maxWidth: 420, margin: "0 auto 28px", gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}>
        {PHOTOS.map((look) => (
          <LookPhoto key={look.src} look={look} sizes="140px" />
        ))}
      </div>
      <span className="kick">Profile ready</span>
      <h1 className="h1" style={{ marginTop: 8 }}>
        You&apos;re all set, {firstName}
      </h1>
      <div className="orn">
        <i />
      </div>
      <p className="mut" style={{ margin: "14px auto 0", maxWidth: "50ch" }}>
        Your details are saved. You can change your location, preferences and measurements anytime in your profile.
      </p>
      <div className="row" style={{ justifyContent: "center", marginTop: 24 }}>
        <Link href={HOME_PATH} className="btn btn-p">
          Go to my profile
        </Link>
      </div>
    </div>
  );
}
