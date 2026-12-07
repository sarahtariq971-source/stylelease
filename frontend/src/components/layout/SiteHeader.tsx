"use client";
// Header for pages open to guests and signed-in users (Browse, outfit detail): the signed-in nav, or
// the guest nav with the guest note of #108 and #128.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/useAuth";
import { PublicNav } from "./PublicNav";
import { TopNav } from "./TopNav";

export function SiteHeader() {
  const { status } = useAuth();
  const path = usePathname();
  const query = useSearchParams().toString();
  if (status === "loading") return <div className="stripe" />;
  if (status === "in") return <TopNav />;
  const back = encodeURIComponent(query ? `${path}?${query}` : path);
  return (
    <>
      <PublicNav announce={false} />
      <p className="xs ctr" style={{ background: "var(--gs)", padding: "10px 16px", margin: 0 }}>
        You&apos;re browsing as a guest. <Link href={`/login?next=${back}`}>Log in</Link> to request a rental.
      </p>
    </>
  );
}
