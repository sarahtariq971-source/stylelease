"use client";
// #24 / #32 Verify email, adapted to a six-digit code with countdown and resend (D3);
// success uses the #38 card style. The account becomes ACTIVE when the code matches.
import { Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { authApi, type User } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { HOME_PATH, useAuth } from "@/lib/auth/useAuth";
import { AuthHeader } from "@/components/layout/AuthHeader";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { RegisterSteps } from "./RegisterSteps";

export function VerifyEmailPage() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const { startSession } = useAuth();
  const email = params.get("email") ?? "";
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(params.get("sent") ? 60 : 0);
  const [message, setMessage] = useState<{ kind: "er" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<User | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) return setMessage({ kind: "er", text: "Enter the 6-digit code from the email." });
    setBusy(true);
    setMessage(null);
    try {
      const session = await authApi.verifyEmail(email, code);
      startSession(session);
      setDone(session.user);
      toast.show({ kind: "ok", title: "Email confirmed", text: "Your account is ready." });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setMessage({ kind: "er", text: err.message });
      if (err.code === "ALREADY_VERIFIED") router.replace("/login");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setSending(true);
    setMessage(null);
    try {
      const { retryAfter } = await authApi.resendCode(email);
      setWait(retryAfter);
      setCode("");
      setMessage({ kind: "ok", text: `A new code is on its way to ${email}.` });
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setMessage({ kind: "er", text: err.message });
      if (typeof err.data.retryAfter === "number") setWait(err.data.retryAfter);
    } finally {
      setSending(false);
    }
  }

  const nextPath = done?.role === "CUSTOMER" ? "/onboarding" : HOME_PATH;

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <AuthHeader band="gota" right={<span className="sm mut">Have an account? <Link href="/login">Log in</Link></span>} />
      <div className="wrap sec" style={{ maxWidth: 860 }}>
        <RegisterSteps current={done ? 4 : 3} />
        {done ? (
          <div className="card col" style={{ maxWidth: 480, margin: "0 auto", padding: "36px 32px", gap: 16 }}>
            <span className="kick">All set</span>
            <h1 className="h2">Email confirmed</h1>
            <Alert kind="ok">Welcome to StyleLease, {done.name.split(" ")[0]}. Your account is now active.</Alert>
            <Link href={nextPath} className="btn btn-p btn-w">
              Continue
            </Link>
          </div>
        ) : (
          <form className="card ctr" style={{ padding: "48px 28px" }} onSubmit={verify} noValidate>
            <div className="empty" style={{ padding: 0 }}>
              <div className="ei">
                <Mail size={24} strokeWidth={1.5} />
              </div>
            </div>
            <span className="kick" style={{ display: "block", marginTop: 16 }}>
              Step 3 of 3
            </span>
            <h1 className="h2" style={{ marginTop: 8 }}>
              Check your email
            </h1>
            <p className="mut" style={{ margin: "10px auto 0", maxWidth: "46ch" }}>
              We sent a 6-digit code to <b>{email || "your email"}</b>. Enter it within 10 minutes to activate your account.
            </p>
            <label className={`fld${message?.kind === "er" ? " err" : ""}`} style={{ maxWidth: 280, margin: "24px auto 0", textAlign: "left" }}>
              Verification code
              <input
                className="in"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                style={{ textAlign: "center", fontSize: 24, letterSpacing: "0.5em", paddingLeft: "calc(12px + 0.5em)" }}
                aria-describedby="code-help"
              />
            </label>
            {message && (
              <Alert kind={message.kind} style={{ maxWidth: 460, margin: "16px auto 0", textAlign: "left" }}>
                {message.text}
              </Alert>
            )}
            <div className="row" style={{ justifyContent: "center", marginTop: 24 }}>
              <SubmitButton busy={busy} busyLabel="Verifying…">
                Verify email
              </SubmitButton>
              <SubmitButton type="button" busy={sending} busyLabel="Sending…" className="btn btn-l" disabled={wait > 0 || !email} onClick={resend}>
                {wait > 0 ? `Resend code (available in ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, "0")})` : "Resend code"}
              </SubmitButton>
            </div>
            <p id="code-help" className="xs mut" style={{ marginTop: 16 }}>
              Wrong email? <Link href="/register">Go back and change it</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
