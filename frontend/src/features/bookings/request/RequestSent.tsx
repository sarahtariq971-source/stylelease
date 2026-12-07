// #181 Request sent: the booking waits for the provider (figure 5.6 Pending Approval).
import Link from "next/link";
import { bookingCode } from "@/lib/format";

export function RequestSent({ bookingId, providerName }: { bookingId: number; providerName: string }) {
  return (
    <div className="card card-pr ctr" style={{ marginTop: 24, padding: "36px 24px" }}>
      <span className="kick">Request sent · {bookingCode(bookingId)}</span>
      <h1 className="h2" style={{ marginTop: 8 }}>Waiting for {providerName}</h1>
      <div className="orn"><i /></div>
      <p className="sm mut" style={{ maxWidth: 440, margin: "14px auto 0" }}>
        They usually reply within a day. Nothing is charged until they accept; then you pay rent and the refundable deposit.
      </p>
      <div className="row" style={{ justifyContent: "center", marginTop: 20 }}>
        <Link href={`/rentals/${bookingId}`} className="btn btn-p">View request</Link>
        <Link href="/browse" className="btn btn-l">Keep browsing</Link>
      </div>
    </div>
  );
}
