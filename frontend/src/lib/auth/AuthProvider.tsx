"use client";
// Session state for the whole app (FR-003, D4): restores the session from the refresh cookie,
// renews the 15-minute access token while the user is active, and ends the session after
// 30 idle minutes unless "Keep me logged in" was ticked (#7, #384, #432).
import { useRouter } from "next/navigation";
import { createContext, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { authApi, type Session, type User } from "@/lib/api/auth";
import { onRefreshNeeded, setAccessToken } from "@/lib/api/client";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { PathTracker } from "./PathTracker";

const IDLE_LIMIT = 30 * 60_000;
const WARN_AT = 28 * 60_000;
const RENEW_EVERY = 13 * 60_000;

type Status = "loading" | "in" | "out";
type AuthValue = {
  status: Status;
  user: User | null;
  // True after a log out or idle timeout: this provider decides where to go, not the page guard.
  leaving: boolean;
  startSession: (s: Session) => void;
  setUser: (u: User) => void;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [expired, setExpired] = useState(false);
  // The current path comes from PathTracker (see there why it is not read here).
  const [path, setPath] = useState("");
  const [leavingFrom, setLeavingFrom] = useState<string | null>(null);
  // Only the page the user left from is affected; once on another page the guard works as usual.
  if (leavingFrom !== null && leavingFrom !== path) setLeavingFrom(null);
  const leaving = leavingFrom === path;
  const remember = useRef(false);
  const lastActive = useRef(0);
  const warned = useRef<number | null>(null);
  const refreshing = useRef<Promise<boolean> | null>(null);

  const startSession = useCallback((s: Session) => {
    setAccessToken(s.accessToken);
    remember.current = s.remember;
    lastActive.current = Date.now();
    setLeavingFrom(null);
    setUser(s.user);
    setStatus("in");
  }, []);

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus("out");
  }, []);

  const refresh = useCallback(() => {
    refreshing.current ??= authApi
      .refresh()
      .then((s) => (startSession(s), true))
      .catch(() => (clear(), false))
      .finally(() => (refreshing.current = null));
    return refreshing.current;
  }, [startSession, clear]);

  const logout = useCallback(async () => {
    setLeavingFrom(path);
    await authApi.logout().catch(() => undefined);
    clear();
    router.push("/login?reason=logged-out");
    toast.show({ kind: "ok", title: "Logged out", text: "See you soon." });
  }, [clear, router, toast, path]);

  useEffect(() => {
    onRefreshNeeded(refresh);
    // The first refresh restores a session after a page load; there is no other source of truth.
    refresh();
    return () => onRefreshNeeded(null);
  }, [refresh]);

  useEffect(() => {
    if (status !== "in") return;
    const mark = () => (lastActive.current = Date.now());
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    let lastRenew = Date.now();
    const timer = setInterval(() => {
      const idle = Date.now() - lastActive.current;
      if (!remember.current && idle >= IDLE_LIMIT) {
        authApi.logout().catch(() => undefined);
        setLeavingFrom(window.location.pathname);
        clear();
        setExpired(true);
        return;
      }
      if (!remember.current && idle >= WARN_AT && warned.current === null) {
        warned.current = toast.show({
          kind: "wa",
          title: "Session ending",
          text: "You’ll be logged out in 2 minutes.",
          action: { label: "Stay logged in", run: () => (mark(), refresh()) },
        });
      } else if (idle < WARN_AT && warned.current !== null) {
        toast.close(warned.current);
        warned.current = null;
      }
      // Renew the access token only for someone still using the page (or a remembered session).
      if (Date.now() - lastRenew >= RENEW_EVERY && (remember.current || idle < RENEW_EVERY)) {
        lastRenew = Date.now();
        refresh();
      }
    }, 15_000);
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, mark));
    };
  }, [status, clear, refresh, toast]);

  const value = useMemo(
    () => ({ status, user, leaving, startSession, setUser, logout }),
    [status, user, leaving, startSession, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      <Suspense fallback={null}>
        <PathTracker onChange={setPath} />
      </Suspense>
      {children}
      {expired && (
        <Dialog
          title="Your session expired"
          text="For your security we logged you out after 30 minutes of inactivity."
          cancelLabel="Close"
          confirmLabel="Log in again"
          onCancel={() => {
            setExpired(false);
            router.push("/login");
          }}
          onConfirm={() => {
            setExpired(false);
            router.push("/login?reason=expired");
          }}
        />
      )}
    </AuthContext.Provider>
  );
}
