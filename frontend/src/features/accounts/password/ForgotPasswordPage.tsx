"use client";
// #33 Forgot password and #34 Link sent (FR-009, D3). The reply is the same for every email.
import { useEffect, useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { emailError } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordCard } from "./PasswordCard";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const problem = emailError(email);
    setError(problem);
    if (problem) return;
    setBusy(true);
    setFailure("");
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      setSentTo(email.trim().toLowerCase());
      setWait(60);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <PasswordCard kick="Link sent" title="Check your inbox">
        <Alert kind="ok">If an account exists for {sentTo}, a reset link is on its way. It works for 30 minutes.</Alert>
        {failure && <Alert kind="er">{failure}</Alert>}
        <SubmitButton type="button" busy={busy} busyLabel="Sending…" className="btn btn-s btn-w" disabled={wait > 0} onClick={() => send()}>
          {wait > 0 ? `Resend link (in ${wait}s)` : "Resend link"}
        </SubmitButton>
        <p className="xs mut">Didn&apos;t get it? Check spam, or try again in 60 seconds.</p>
      </PasswordCard>
    );
  }

  return (
    <PasswordCard kick="Password help" title="Forgot your password?" text="Enter your email and we will send a link to set a new one.">
      <form className="col" style={{ gap: 16 }} onSubmit={send} noValidate>
        {failure && <Alert kind="er">{failure}</Alert>}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          error={error}
          help="Use the email you registered with"
          onChange={(e) => setEmail(e.target.value)}
        />
        <SubmitButton busy={busy} busyLabel="Sending…" className="btn btn-p btn-w">
          Send reset link
        </SubmitButton>
      </form>
    </PasswordCard>
  );
}
