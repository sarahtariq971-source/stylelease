// Frame shared by the ForgotReset board states (#33 to #40): ajrak band and one centred card.
import Link from "next/link";
import type { ReactNode } from "react";
import { AuthHeader } from "@/components/layout/AuthHeader";

type Props = { kick: string; title: string; text?: string; back?: { href: string; label: string }; children: ReactNode };

export function PasswordCard({ kick, title, text, back = { href: "/login", label: "Back to log in" }, children }: Props) {
  return (
    <div className="scr" style={{ minHeight: "100vh", position: "relative" }}>
      <AuthHeader
        band="ajrak"
        right={
          <Link href={back.href} className="btn btn-l">
            {back.label}
          </Link>
        }
      />
      <div className="wrap sec" style={{ display: "grid", placeItems: "center" }}>
        <div className="card" style={{ width: "100%", maxWidth: 480, padding: "36px 32px" }}>
          <div className="col" style={{ gap: 16 }}>
            <span className="kick">{kick}</span>
            <h1 className="h2">{title}</h1>
            {text && <p className="sm mut">{text}</p>}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
