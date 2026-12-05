"use client";
// #35 New password, #36 mismatch or weak, #37 link expired, #38 password changed (D3: single-use, 30 minutes).
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { NewPasswordFields, newPasswordErrors, type NewPassword } from "./NewPasswordFields";
import { PasswordCard } from "./PasswordCard";

export function ResetPasswordPage() {
  const token = useSearchParams().get("token") ?? "";
  const [value, setValue] = useState<NewPassword>({ password: "", confirm: "" });
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [state, setState] = useState<"form" | "expired" | "done">(token ? "form" : "expired");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    const found = newPasswordErrors(value);
    setErrors(found);
    if (found.password || found.confirm) return;
    setBusy(true);
    setFailure("");
    try {
      await authApi.resetPassword(token, value.password);
      setState("done");
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (err.code === "LINK_EXPIRED") setState("expired");
      else {
        setErrors({ password: err.fields.password });
        setFailure(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (state === "expired") {
    return (
      <PasswordCard kick="Link expired" title="This reset link has expired">
        <Alert kind="wa">This link expired or was already used. Reset links work once, for 30 minutes.</Alert>
        <Link href="/forgot-password" className="btn btn-p btn-w">
          Send a new link
        </Link>
      </PasswordCard>
    );
  }

  if (state === "done") {
    return (
      <PasswordCard kick="All set" title="Password changed">
        <Alert kind="ok">Password updated. For your safety we logged you out of other devices.</Alert>
        <Link href="/login" className="btn btn-p btn-w">
          Log in
        </Link>
      </PasswordCard>
    );
  }

  return (
    <PasswordCard kick="Set new password" title="Choose a new password" text="Use 8+ characters with A-Z, a-z, 0-9 and a symbol.">
      <form className="col" style={{ gap: 16 }} onSubmit={save} noValidate>
        {failure && <Alert kind="er">{failure}</Alert>}
        <NewPasswordFields value={value} onChange={setValue} errors={errors} />
        <SubmitButton busy={busy} busyLabel="Saving…" className="btn btn-p btn-w">
          Save new password
        </SubmitButton>
      </form>
    </PasswordCard>
  );
}
