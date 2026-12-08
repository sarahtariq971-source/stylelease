"use client";
// Access to the session from any client component.
import { useContext } from "react";
import type { Role } from "@/lib/api/auth";
import { AuthContext } from "./AuthProvider";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// Landing after login: customers go to Home (F9, DECISIONS 6 Dec 2026), administrators to their
// dashboard (F18); providers keep Profile until the F17 dashboard exists (DECISIONS 4 Dec 2026).
export function homePath(role: Role | undefined) {
  if (role === "ADMINISTRATOR") return "/admin/dashboard";
  return role === "CUSTOMER" ? "/home" : "/profile";
}

// Only same-site paths are followed after login, never another website.
export function safeNext(next: string | null, role: Role | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : homePath(role);
}
