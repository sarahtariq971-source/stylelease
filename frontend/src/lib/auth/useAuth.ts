"use client";
// Access to the session from any client component.
import { useContext } from "react";
import { AuthContext } from "./AuthProvider";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// Temporary landing after login (DECISIONS 4 Dec 2026) until F9 home and F17 dashboard exist.
export const HOME_PATH = "/profile";

// Only same-site paths are followed after login, never another website.
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : HOME_PATH;
}
