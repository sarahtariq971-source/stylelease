"use client";
// #187 to #198 Pay rent and deposit (FR-045, FR-046, UC-07 steps 6 to 8, figure 5.5.8): opening the
// page moves the booking to Payment Pending; the gateway's signed receipt confirms it (#192).
// Processing #189, failed #190 (stays Payment Pending), leave dialog #444, toasts #408 and #409.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { bookingsApi, type Booking } from "@/lib/api/bookings";
import { useAuth } from "@/lib/auth/useAuth";
import { bookingCode, daysLabel, pkr } from "@/lib/format";
import { Alert } from "@/components/ui/Alert";
import { Dialog } from "@/components/ui/Dialog";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { ListingPhoto } from "@/features/listings/ListingPhoto";
import { BookingSteps } from "../BookingSteps";
import { payErrors, PayForm, toCharge, type PayValues } from "./PayForm";

export function CheckoutPage({ id }: { id: number }) {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [values, setValues] = useState<PayValues>({ method: "CARD", card: "", expiry: "", cvc: "", name: user?.name ?? "", wallet: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    bookingsApi.get(id).then(async (got) => {
      setB(["ACCEPTED", "PAYMENT_PENDING"].includes(got.status) ? await bookingsApi.startPayment(id) : got);
    }).catch((err) => {
      if (!(err instanceof ApiError)) throw err;
      setError(err.message);
    });
  }, [id]);

  async function pay() {
    if (!b) return;
    const found = payErrors(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFailed("");
    try {
      const { receipt } = await bookingsApi.charge(b.bookingId, toCharge(values));
      setB(await bookingsApi.confirmPayment(b.bookingId, receipt));
      toast.show({ kind: "ok", title: "Payment successful", text: `Booking ${bookingCode(b.bookingId)} confirmed.` });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setFailed(err.message);
      if (err.code === "NOT_A_TEST_NUMBER") setErrors(values.method === "CARD" ? { card: "Use the test card" } : { wallet: "Use the test number" });
      toast.show({ kind: "er", title: "Payment failed", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <>
      <div className="stripe" />
      <nav className="nav" aria-label="Payment">
        <Link className="logo" href="/rentals" onClick={(e) => b?.status === "PAYMENT_PENDING" && (e.preventDefault(), setLeaving(true))}>Style<i>Lease</i></Link>
        <span className="sm mut">Secure payment · test mode</span>
      </nav>
      <div className="gota" />
    </>
  );

  if (error) return <div className="scr" style={{ minHeight: "100vh" }}>{header}<div className="wrap sec-s"><Alert kind="er">{error}</Alert></div></div>;
  if (!b) return <div className="pad"><span className="spin animate-spin" aria-label="Loading" /></div>;
  const paid = b.status !== "PAYMENT_PENDING";

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      {header}
      <div className="wrap sec-s">
        <BookingSteps at={paid && b.payment ? 3 : 2} />
        {paid ? (
          <div className="card card-pr ctr" style={{ marginTop: 24, padding: "36px 24px" }}>
            <span className="kick">{b.payment ? `Booking confirmed · ${bookingCode(b.bookingId)}` : bookingCode(b.bookingId)}</span>
            <h1 className="h2" style={{ marginTop: 8 }}>{b.payment ? "You’re all set" : "This booking can’t be paid now"}</h1>
            <div className="orn"><i /></div>
            {b.payment && (
              <p className="sm mut" style={{ maxWidth: 460, margin: "14px auto 0" }}>
                {pkr(b.payment.rentalAmount + b.payment.depositAmount)} paid (rent {pkr(b.payment.rentalAmount)} + deposit {pkr(b.payment.depositAmount)} held).{" "}
                {b.handoverOption === "PICKUP" ? `Pickup ${daysLabel(b.startDate, b.startDate)}${b.pickupAddress ? ` at ${b.pickupAddress}` : ""}.` : `Delivery on ${daysLabel(b.startDate, b.startDate)}.`}
              </p>
            )}
            <div className="row" style={{ justifyContent: "center", marginTop: 20 }}>
              <Link href={`/rentals/${b.bookingId}`} className="btn btn-p">View booking</Link>
              <Link href="/rentals" className="btn btn-l">My rentals</Link>
            </div>
          </div>
        ) : (
          <div className="split" style={{ marginTop: 24 }}>
            <div className="col" style={{ gap: 18 }}>
              <h1 className="h2">Pay to confirm your booking</h1>
              {failed ? <Alert kind="er"><b>Payment failed.</b> {failed}</Alert>
                : <Alert kind="in">{b.listing.providerName} accepted your request. Pay now to lock the dates.</Alert>}
              <PayForm values={values} errors={errors} onChange={(v) => (setValues((o) => ({ ...o, ...v })), setErrors({}))} />
            </div>
            <aside className="card card-pr col" style={{ gap: 14 }}>
              <div className="row" style={{ flexWrap: "nowrap" }}>
                <ListingPhoto url={b.listing.coverUrl ?? undefined} small style={{ width: 80 }} />
                <div><b>{b.listing.name}</b><div className="xs mut">{daysLabel(b.startDate, b.endDate)} · {b.handoverOption === "PICKUP" ? "Pickup" : "Delivery"}</div></div>
              </div>
              <div className="hr" />
              <dl className="kv">
                <dt>Rent · {b.days} days</dt><dd>{pkr(b.amounts.rent)}</dd>
                <dt>Delivery</dt><dd>{b.amounts.deliveryFee ? pkr(b.amounts.deliveryFee) : b.handoverOption === "PICKUP" ? "Free (pickup)" : "Free"}</dd>
                <dt>Security deposit</dt><dd>{pkr(b.amounts.deposit)}</dd>
              </dl>
              <p className="alert a-go xs">The deposit is held and refunded if return photos match handover photos.</p>
              <div className="hr" />
              <div className="row sp"><b>Pay now</b><b className="price">{pkr(b.amounts.total)}</b></div>
              <SubmitButton type="button" busy={busy} busyLabel="Processing…" className="btn btn-p btn-w" onClick={pay}>
                {failed ? `Try again · ${pkr(b.amounts.total)}` : values.method === "CARD" ? `Pay ${pkr(b.amounts.total)}` : "Send wallet request"}
              </SubmitButton>
            </aside>
          </div>
        )}
      </div>
      {leaving && (
        <Dialog title="Leave payment?" text="Your request stays accepted. You can pay later from My rentals." cancelLabel="Stay and pay"
          confirmLabel="Leave" onCancel={() => setLeaving(false)} onConfirm={() => router.push("/rentals")} />
      )}
    </div>
  );
}
