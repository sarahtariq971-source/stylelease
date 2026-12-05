// #53 All set. The outfit count and the match and colour buttons are 8th-semester features, so the
// card links to the profile, the temporary landing page (DECISIONS 4 Dec 2026).
import Link from "next/link";
import { HOME_PATH } from "@/lib/auth/useAuth";

export function AllSetStep({ firstName }: { firstName: string }) {
  return (
    <div className="card ctr" style={{ marginTop: 32, padding: "56px 28px" }}>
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
