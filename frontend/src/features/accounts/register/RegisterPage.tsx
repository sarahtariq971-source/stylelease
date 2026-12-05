"use client";
// #17 to #32 Register with role selection (UC-01 steps 1 to 5, figure 5.5.1).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { HOME_PATH, useAuth } from "@/lib/auth/useAuth";
import { AuthHeader } from "@/components/layout/AuthHeader";
import { DetailsForm } from "./DetailsForm";
import { RegisterSteps } from "./RegisterSteps";
import { RoleStep } from "./RoleStep";

export function RegisterPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { status } = useAuth();
  const [role, setRole] = useState<"CUSTOMER" | "CLOTHING_PROVIDER">(
    params.get("role") === "provider" ? "CLOTHING_PROVIDER" : "CUSTOMER",
  );
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    if (status === "in") router.replace(HOME_PATH);
  }, [status, router]);

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <AuthHeader
        band="gota"
        right={
          <span className="sm mut">
            Have an account? <Link href="/login">Log in</Link>
          </span>
        }
      />
      <div className="wrap sec" style={{ maxWidth: 860 }}>
        <RegisterSteps current={step} />
        {step === 1 ? (
          <RoleStep role={role} onChange={setRole} onContinue={() => setStep(2)} />
        ) : (
          <DetailsForm role={role} onChangeRole={() => setStep(1)} />
        )}
      </div>
    </div>
  );
}
