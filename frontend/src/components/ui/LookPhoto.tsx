// A decorative fashion photo inside the designed frame (.ph: gold inner line, square corners).
// Only for the decorative places agreed on 5 Dec 2026 (docs/DECISIONS.md); outfit, profile and
// condition photos still come only from users' uploads.
import Image from "next/image";
import type { CSSProperties } from "react";

export type Look = { src: string; alt: string };

type Props = {
  look: Look;
  shape?: "" | "w" | "sq" | "wide" | "free";
  sizes: string;
  priority?: boolean;
  style?: CSSProperties;
  position?: string;
};

export function LookPhoto({ look, shape = "", sizes, priority, style, position = "center top" }: Props) {
  return (
    <div className={`ph look ${shape}`} style={style}>
      <Image
        src={look.src}
        alt={look.alt}
        fill
        sizes={sizes}
        priority={priority}
        style={{ objectFit: "cover", objectPosition: position }}
      />
    </div>
  );
}
