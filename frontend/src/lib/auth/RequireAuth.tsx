"use client";
// Protected pages (F3): a signed-out visitor goes to login and comes back afterwards.
// The backend still checks every request; this only decides what the page shows.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { Role } from "@/lib/api/auth";
import { useAuth } from "./useAuth";
import { AccessDenied } from "./AccessDenied";

export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { status, user, leaving } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams().toString();

  useEffect(() => {
    if (status === "out" && !leaving) {
      const back = query ? `${path}?${query}` : path;
      router.replace(`/login?next=${encodeURIComponent(back)}`);
    }
  }, [status, leaving, path, query, router]);

  if (status !== "in" || !user) {
    // #467 app loading
    return (
      <div className="scr" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <span className="spin animate-spin" aria-label="Loading" />
      </div>
    );
  }
  if (roles && !roles.includes(user.role)) return <AccessDenied />;
  return children;
}
