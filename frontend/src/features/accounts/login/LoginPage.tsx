"use client";
// #1 to #16 Log in (all roles): default, logging in, empty fields, wrong password, locked (D4),
// suspended, session expired, logged out. Figure 5.5.2; FR-003.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { safeNext, useAuth } from "@/lib/auth/useAuth";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { LoginNotice } from "./LoginNotice";
import { LoginPhotos } from "./LoginPhotos";

export type Problem =
  | { kind: "wrong"; left: number }
  | { kind: "locked"; until: number }
  | { kind: "suspended"; text: string }
  | { kind: "other"; text: string };

export function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { status, user, startSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  const unlock = useCallback(() => setProblem(null), []);
  const reason = params.get("reason");
  const nextParam = params.get("next");

  useEffect(() => {
    if (status === "in" && !busy) router.replace(safeNext(nextParam, user?.role));
  }, [status, busy, nextParam, user, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const missing = {
      email: email.trim() ? undefined : "Enter your email address",
      password: password ? undefined : "Enter your password",
    };
    setErrors(missing);
    if (missing.email || missing.password) return;
    setBusy(true);
    setProblem(null);
    try {
      const session = await authApi.login(email.trim(), password, remember);
      startSession(session);
      router.replace(safeNext(nextParam, session.user.role));
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) throw err;
      if (err.code === "EMAIL_NOT_VERIFIED") {
        router.push(`/register/verify?email=${encodeURIComponent(email.trim().toLowerCase())}`);
      } else if (err.code === "INVALID_CREDENTIALS") {
        setProblem({ kind: "wrong", left: Number(err.data.attemptsLeft ?? 0) });
      } else if (err.code === "ACCOUNT_LOCKED") {
        setProblem({ kind: "locked", until: Date.now() + Number(err.data.retryAfter ?? 900) * 1000 });
      } else if (err.code === "ACCOUNT_SUSPENDED") {
        setProblem({ kind: "suspended", text: err.message });
      } else {
        setProblem({ kind: "other", text: err.message });
      }
    }
  }

  const blocked = problem?.kind === "locked" || problem?.kind === "suspended";
  const wrong = problem?.kind === "wrong";

  return (
    <div className="scr" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div className="stripe" />
      {/* The jaali pattern runs behind the photos and the form, full screen (Khadija, 5 Dec 2026). */}
      <div style={{ position: "relative", background: "var(--alt)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", flex: 1 }}>
        <div className="jaali" />
        <LoginPhotos />
        <div style={{ display: "grid", placeItems: "center", padding: "24px 24px 72px" }}>
          <form
            className="card card-pr col"
            style={{ width: "100%", maxWidth: 560, gap: 22, padding: "clamp(32px,5vw,60px) clamp(22px,5vw,60px)" }}
            onSubmit={submit}
            noValidate
          >
            <Link className="logo" href="/" style={{ alignSelf: "center", marginBottom: 6 }}>
              Style<i>Lease</i>
            </Link>
            <div className="ctr">
              <h1 className="h2">Welcome back</h1>
              <p className="mut sm" style={{ marginTop: 6 }}>
                Log in as a customer, clothing provider or admin. We open the right dashboard for you.
              </p>
              <div className="orn">
                <i />
              </div>
            </div>
            {problem ? (
              <LoginNotice problem={problem} onUnlock={unlock} />
            ) : reason === "expired" ? (
              <Alert kind="wa">Your session expired after 30 minutes of inactivity. Please log in again to continue.</Alert>
            ) : reason === "logged-out" ? (
              <Alert kind="ok">You have logged out safely.</Alert>
            ) : null}
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              error={errors.email}
              invalid={wrong}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordField
              label="Password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              error={errors.password}
              invalid={wrong}
              onChange={setPassword}
            />
            <div className="row sp sm">
              <label className="chk">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Keep me logged in
              </label>
              <Link href="/forgot-password">Forgot password?</Link>
            </div>
            <SubmitButton busy={busy} busyLabel="Logging in…" disabled={blocked} className={`btn ${blocked ? "btn-x" : "btn-p"} btn-w`}>
              Log in
            </SubmitButton>
            <p className="sm ctr mut">
              New to StyleLease? <Link href="/register">Create an account</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
