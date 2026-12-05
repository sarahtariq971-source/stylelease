"use client";
// New password and confirmation with the strength bar (#35, #36, #39).
import { confirmError, passwordError } from "@/lib/validation";
import { PasswordField } from "@/components/ui/PasswordField";

export type NewPassword = { password: string; confirm: string };

export function newPasswordErrors(v: NewPassword) {
  const password = passwordError(v.password);
  return { password, confirm: password ? "" : confirmError(v.password, v.confirm) };
}

type Props = { value: NewPassword; onChange: (v: NewPassword) => void; errors: { password?: string; confirm?: string } };

export function NewPasswordFields({ value, onChange, errors }: Props) {
  return (
    <>
      <PasswordField
        label="New password"
        autoComplete="new-password"
        value={value.password}
        onChange={(password) => onChange({ ...value, password })}
        error={errors.password}
        strength
      />
      <PasswordField
        label="Confirm new password"
        autoComplete="new-password"
        value={value.confirm}
        onChange={(confirm) => onChange({ ...value, confirm })}
        error={errors.confirm}
      />
    </>
  );
}
