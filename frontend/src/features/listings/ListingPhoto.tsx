// An uploaded listing photo inside the designed .ph frame (gold inner line), or the empty frame
// when there is none. Photos only ever come from the provider's uploads (CLAUDE.md section 4).
import type { CSSProperties, ReactNode } from "react";
import { API_ORIGIN } from "@/lib/api/client";

type Props = { url?: string; shape?: "sq" | "w" | ""; small?: boolean; style?: CSSProperties; children?: ReactNode };

export function ListingPhoto({ url, shape = "", small, style, children }: Props) {
  if (!url) {
    return (
      <div className={`ph ${shape}`} style={small ? { width: 48, padding: 0, outlineOffset: -4, ...style } : style}>
        {children}
      </div>
    );
  }
  return (
    <div className={`ph pic ${shape}${small ? " sm" : ""}`} style={small ? { width: 48, ...style } : style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- photos are served by the backend API (D2) */}
      <img src={`${API_ORIGIN}${url}`} alt="" />
      {children}
    </div>
  );
}
