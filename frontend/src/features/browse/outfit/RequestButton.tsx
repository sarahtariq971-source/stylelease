"use client";
// #125 "Choose dates to request" (F10, UC-07 step 1). Customers go to the request page; guests get
// the login gate #434, which returns them here after logging in. Providers and admins don't rent.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import { Dialog } from "@/components/ui/Dialog";

export function RequestButton({ listingId }: { listingId: number }) {
  const router = useRouter();
  const { status, user } = useAuth();
  const [gate, setGate] = useState(false);
  const [signUp, setSignUp] = useState(false);
  const href = `/outfits/${listingId}/request`;

  if (status === "loading" || (status === "in" && user?.role !== "CUSTOMER")) return null;
  if (status === "in")
    return <Link href={href} className="btn btn-p" style={{ alignSelf: "flex-start" }}>Choose dates to request</Link>;

  return (
    <>
      <button type="button" className="btn btn-p" style={{ alignSelf: "flex-start" }} onClick={() => setGate(true)}>
        Choose dates to request
      </button>
      {gate && (
        <Dialog title="Log in to continue" text="You need an account to request rentals." cancelLabel="Not now"
          confirmLabel={signUp ? "Sign up" : "Log in"} onCancel={() => setGate(false)}
          onConfirm={() => router.push(signUp ? "/register" : `/login?next=${encodeURIComponent(href)}`)}>
          <label className="chk xs" style={{ marginTop: 12 }}>
            <input type="checkbox" checked={signUp} onChange={(e) => setSignUp(e.target.checked)} />
            New here? Sign up takes 1 minute
          </label>
        </Dialog>
      )}
    </>
  );
}
