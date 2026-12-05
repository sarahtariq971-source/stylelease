"use client";
// #49 to #58 Customer onboarding after email verification: location, preferences, measurements,
// all set (FR-005 to FR-008). "Skip for now" moves past the current step.
import { useState } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import { AuthHeader } from "@/components/layout/AuthHeader";
import { AllSetStep } from "./AllSetStep";
import { LocationStep } from "./LocationStep";
import { MeasurementsStep } from "./MeasurementsStep";
import { PreferencesStep } from "./PreferencesStep";

const STEPS = ["Location", "Preferences", "Measurements"];

export function OnboardingPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const firstName = user?.name.split(" ")[0] ?? "";
  const next = () => setStep((s) => Math.min(s + 1, 3));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="scr" style={{ minHeight: "100vh" }}>
      <AuthHeader
        band="gota"
        right={
          step < 3 && (
            <button type="button" className="btn btn-l" onClick={next}>
              Skip for now
            </button>
          )
        }
      />
      <div className="wrap sec" style={{ maxWidth: 920 }}>
        <div className="steps">
          {STEPS.map((label, i) => (
            <span key={label} className={i < step ? "dn" : i === step ? "on" : ""} aria-current={i === step ? "step" : undefined}>
              {label}
            </span>
          ))}
        </div>
        {step === 0 && <LocationStep firstName={firstName} onDone={next} />}
        {step === 1 && <PreferencesStep onDone={next} onBack={back} />}
        {step === 2 && <MeasurementsStep onDone={next} onBack={back} />}
        {step === 3 && <AllSetStep firstName={firstName} />}
      </div>
    </div>
  );
}
