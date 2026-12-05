"use client";
// Alerts above the login form: #4 wrong password, #5 locked with a live countdown, #6 suspended.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import type { Problem } from "./LoginPage";

function clock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function LoginNotice({ problem, onUnlock }: { problem: Problem; onUnlock: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const until = problem.kind === "locked" ? problem.until : 0;

  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= until) onUnlock();
    }, 1000);
    return () => clearInterval(timer);
  }, [until, onUnlock]);

  switch (problem.kind) {
    case "wrong":
      return (
        <Alert kind="er">
          Email or password is incorrect. {problem.left} {problem.left === 1 ? "attempt" : "attempts"} left before a
          15-minute lock.
        </Alert>
      );
    case "locked":
      return (
        <Alert kind="wa">
          Too many failed attempts. Try again in {clock(until - now)}, or{" "}
          <Link href="/forgot-password">reset your password</Link>.
        </Alert>
      );
    case "suspended":
      return <Alert kind="er">{problem.text}</Alert>;
    default:
      return <Alert kind="er">{problem.text}</Alert>;
  }
}
