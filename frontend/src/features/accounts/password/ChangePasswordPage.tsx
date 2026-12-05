"use client";
// #39 Change password while logged in, #40 wrong current password; toast #382 (FR-009).
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import { useAuth } from "@/lib/auth/useAuth";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/Toast";
import { NewPasswordFields, newPasswordErrors, type NewPassword } from "./NewPasswordFields";
import { PasswordCard } from "./PasswordCard";

export function ChangePasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const { startSession } = useAuth();
  const [current, setCurrent] = useState("");
  const [value, setValue] = useState<NewPassword>({ password: "", confirm: "" });
  const [errors, setErrors] = useState<{ current?: string; password?: string; confirm?: string }>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    const found = { current: current ? "" : "Enter your current password", ...newPasswordErrors(value) };
    setErrors(found);
    if (found.current || found.password || found.confirm) return;
    setBusy(true);
    setFailure("");
    try {
      startSession(await usersApi.changePassword(current, value.password));
      toast.show({ kind: "ok", title: "Password changed", text: "Other devices were logged out." });
      router.push("/profile?tab=security");
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) throw err;
      if (err.code === "WRONG_PASSWORD") setErrors({ current: "Current password is incorrect" });
      else {
        setErrors({ password: err.fields.newPassword });
        setFailure(err.message);
      }
    }
  }

  return (
    <PasswordCard
      kick="Settings · security"
      title="Change password"
      text="Changing it will log you out of other devices."
      back={{ href: "/profile?tab=security", label: "Back to profile" }}
    >
      <form className="col" style={{ gap: 16 }} onSubmit={save} noValidate>
        {failure && <Alert kind="er">{failure}</Alert>}
        <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={setCurrent} error={errors.current} />
        <NewPasswordFields value={value} onChange={setValue} errors={errors} />
        <SubmitButton busy={busy} busyLabel="Updating…" className="btn btn-p btn-w">
          Update password
        </SubmitButton>
      </form>
    </PasswordCard>
  );
}
