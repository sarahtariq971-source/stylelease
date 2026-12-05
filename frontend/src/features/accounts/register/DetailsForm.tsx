"use client";
// #18 customer form, #19 provider form, #20 validation errors, #21 email already used,
// #22 weak password, #23 creating account. FR-001, FR-002, D6.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authApi, type ProviderType } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { PASSWORD_RULE, cityError, cleanCity, cleanPhone, confirmError, emailError, nameError, passwordError, phoneError } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { Field } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { Segmented } from "@/components/ui/Segmented";
import { SubmitButton } from "@/components/ui/SubmitButton";

type Errors = Record<string, string>;

export function DetailsForm({ role, onChangeRole }: { role: "CUSTOMER" | "CLOTHING_PROVIDER"; onChangeRole: () => void }) {
  const router = useRouter();
  const provider = role === "CLOTHING_PROVIDER";
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "", password: "", confirm: "", boutiqueName: "" });
  const [providerType, setProviderType] = useState<ProviderType>("INDIVIDUAL");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [alert, setAlert] = useState<{ text: string; takenEmail?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof f) => (value: string) => setF((s) => ({ ...s, [key]: value }));

  function check(): Errors {
    const e: Errors = {
      name: nameError(f.name),
      email: emailError(f.email),
      phone: phoneError(f.phone),
      city: cityError(f.city),
      password: passwordError(f.password),
      confirm: f.password && !passwordError(f.password) ? confirmError(f.password, f.confirm) : "",
      boutiqueName: provider && providerType === "BOUTIQUE" && !f.boutiqueName.trim() ? "Enter your boutique name" : "",
      acceptTerms: terms ? "" : "You must accept the terms to continue",
    };
    return Object.fromEntries(Object.entries(e).filter(([, v]) => v));
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const found = check();
    setErrors(found);
    const count = Object.keys(found).filter((k) => k !== "acceptTerms").length;
    setAlert(count ? { text: `Please fix the ${count} highlighted field${count === 1 ? "" : "s"}.` } : null);
    if (Object.keys(found).length) return;
    setBusy(true);
    const email = f.email.trim().toLowerCase();
    try {
      await authApi.register({
        role,
        name: f.name.trim(),
        email,
        phone: cleanPhone(f.phone),
        city: cleanCity(f.city),
        password: f.password,
        acceptTerms: terms,
        ...(provider ? { providerType, boutiqueName: providerType === "BOUTIQUE" ? f.boutiqueName.trim() : undefined } : {}),
      });
      router.push(`/register/verify?email=${encodeURIComponent(email)}&sent=1`);
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) throw err;
      setErrors(err.fields);
      setAlert(err.code === "EMAIL_TAKEN" ? { text: "", takenEmail: email } : { text: err.message });
    }
  }

  return (
    <form className="card card-pr" style={{ maxWidth: 640, margin: "0 auto", padding: "clamp(24px,4vw,40px)" }} onSubmit={submit} noValidate>
      <div className="row sp" style={{ alignItems: "flex-end" }}>
        <div>
          <span className="kick">Step 2 of 3 · {provider ? "Clothing provider" : "Customer"}</span>
          <h1 className="h2" style={{ marginTop: 8 }}>
            Create your account
          </h1>
        </div>
        <button type="button" className="btn btn-l" onClick={onChangeRole}>
          Change role
        </button>
      </div>
      {alert && (
        <Alert kind="er" style={{ marginTop: 20 }}>
          {alert.takenEmail ? (
            <>
              An account with {alert.takenEmail} already exists. <Link href="/login">Log in</Link> or{" "}
              <Link href="/forgot-password">reset your password</Link>.
            </>
          ) : (
            alert.text
          )}
        </Alert>
      )}
      <div className="g2" style={{ marginTop: 24 }}>
        <Field label="Full name" autoComplete="name" placeholder="e.g. Ayesha Khan" value={f.name} error={errors.name} onChange={(e) => set("name")(e.target.value)} />
        <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} error={errors.email} onChange={(e) => set("email")(e.target.value)} />
        <Field
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          placeholder="03XX XXXXXXX"
          value={f.phone}
          error={errors.phone}
          help="We send booking updates here"
          onChange={(e) => set("phone")(e.target.value)}
        />
        <Field
          label="City"
          autoComplete="address-level2"
          placeholder="e.g. Wah Cantt"
          value={f.city}
          error={errors.city}
          onChange={(e) => set("city")(e.target.value)}
        />
        {provider && (
          <>
            <div className={`fld${errors.providerType ? " err" : ""}`}>
              Provider type
              <Segmented
                name="providerType"
                value={providerType}
                onChange={setProviderType}
                options={[
                  { value: "INDIVIDUAL", label: "Individual" },
                  { value: "BOUTIQUE", label: "Boutique" },
                ]}
              />
              {errors.providerType && <span className="msg">{errors.providerType}</span>}
            </div>
            {providerType === "BOUTIQUE" && (
              <Field
                label="Boutique name"
                value={f.boutiqueName}
                error={errors.boutiqueName}
                help="Shown to customers on your storefront"
                onChange={(e) => set("boutiqueName")(e.target.value)}
              />
            )}
          </>
        )}
        <PasswordField
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={f.password}
          onChange={set("password")}
          error={errors.password}
          help={PASSWORD_RULE}
          strength
        />
        <PasswordField label="Confirm password" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} error={errors.confirm} />
      </div>
      <label className="chk" style={{ marginTop: 20 }}>
        <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
        <span>
          I agree to the Terms, Privacy policy and the deposit and damage rules.
          {errors.acceptTerms && (
            <>
              <br />
              <span style={{ color: "var(--er)" }}>{errors.acceptTerms}</span>
            </>
          )}
        </span>
      </label>
      <div className="row" style={{ marginTop: 28, justifyContent: "center" }}>
        <SubmitButton busy={busy} busyLabel="Creating account…" className="btn btn-p btn-wm" style={{ minWidth: 280 }}>
          Create account
        </SubmitButton>
      </div>
    </form>
  );
}
