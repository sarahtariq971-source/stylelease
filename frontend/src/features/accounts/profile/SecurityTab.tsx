// #63 Security. Logged-in devices and delete account are left out for now (D4).
import Link from "next/link";

export function SecurityTab() {
  return (
    <div className="col" style={{ gap: 18 }}>
      <h2 className="h3">Security</h2>
      <div className="row sp box">
        <div>
          <b>Password</b>
          <div className="xs mut">Changing it logs you out of other devices.</div>
        </div>
        <Link href="/profile/password" className="btn btn-s btn-sm">
          Change password
        </Link>
      </div>
    </div>
  );
}
