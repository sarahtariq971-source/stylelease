// Shared form rules with the messages from the designs (#3, #20, #22, #36, #66).
// The backend checks the same rules again; these only give instant feedback.

export const PASSWORD_RULE = "Use 8+ characters with a number";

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

export function passwordError(value: string) {
  if (value.length < 8 || !/\d/.test(value)) return PASSWORD_RULE;
  if (new TextEncoder().encode(value).length > 72) return "Use at most 72 characters";
  return "";
}

export function confirmError(password: string, confirm: string) {
  return password === confirm ? "" : "Passwords do not match";
}

// Strength bar under password fields (#19, #22, #35, #36): weak in error red, strong in success green.
export function passwordStrength(value: string): { width: string; colour: string; label: string } {
  if (!value) return { width: "0%", colour: "var(--bd)", label: PASSWORD_RULE };
  let score = 0;
  if (value.length >= 8) score++;
  if (/\d/.test(value)) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (value.length >= 12 || /[^A-Za-z0-9]/.test(value)) score++;
  if (passwordError(value)) {
    const missing = value.length < 8 ? "use at least 8 characters" : "add a number";
    return { width: "30%", colour: "var(--er)", label: `Weak · ${missing}` };
  }
  if (score <= 2) return { width: "55%", colour: "var(--wa)", label: "Good · a capital letter makes it stronger" };
  return { width: "85%", colour: "var(--ok)", label: "Strong password" };
}
