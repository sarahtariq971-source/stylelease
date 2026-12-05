// Shared form rules with the messages from the designs (#3, #20, #22, #36, #66).
// The backend checks the same rules again; these only give instant feedback.

export const PASSWORD_RULE = "Use 8+ characters with A-Z, a-z, 0-9 and a symbol";

// The same checks as backend/app/core/passwords.py (Khadija, 5 Dec 2026).
const PASSWORD_CHECKS: { missing: string; test: (v: string) => boolean }[] = [
  { missing: "8+ characters", test: (v) => v.length >= 8 },
  { missing: "capital letter", test: (v) => /[A-Z]/.test(v) },
  { missing: "small letter", test: (v) => /[a-z]/.test(v) },
  { missing: "number", test: (v) => /\d/.test(v) },
  { missing: "symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export function nameError(value: string) {
  return value.trim().length < 2 ? "Enter your full name" : "";
}

export function emailError(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email, like name@gmail.com";
}

export function cleanPhone(value: string) {
  return value.replace(/[\s-]/g, "");
}

export function phoneError(value: string) {
  return /^03\d{9}$/.test(cleanPhone(value)) ? "" : "Enter an 11-digit number starting with 03";
}

// Any city may be typed (Khadija, 5 Dec 2026); the backend applies the same rule.
export function cleanCity(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function cityError(value: string) {
  return /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(cleanCity(value)) ? "" : "Enter your city, like Wah Cantt";
}

export function passwordError(value: string) {
  const missing = PASSWORD_CHECKS.filter((c) => !c.test(value)).map((c) => c.missing);
  if (missing.length) return `Needs: ${missing.join(", ")}`;
  if (new TextEncoder().encode(value).length > 72) return "Use at most 72 characters";
  return "";
}

export function confirmError(password: string, confirm: string) {
  return password === confirm ? "" : "Passwords do not match";
}

// The line under new-password fields (#19, #22, #35): red and naming what is missing until every
// check passes, then green (Khadija, 5 Dec 2026: no strength bar, one short line only).
export function passwordStrength(value: string): { colour: string; label: string } {
  const problem = passwordError(value);
  return problem ? { colour: "var(--er)", label: problem } : { colour: "var(--ok)", label: "Strong password" };
}
