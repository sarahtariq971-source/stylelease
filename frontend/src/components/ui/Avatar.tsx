// Round avatar (.av / .av-l): the uploaded profile photo, or the initials when there is none.
import { API_ORIGIN } from "@/lib/api/client";
import type { User } from "@/lib/api/auth";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function Avatar({ user, large }: { user: User; large?: boolean }) {
  const cls = `av${large ? " av-l" : ""}`;
  if (user.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- photos are served by the backend API (D2)
      <img className={cls} src={`${API_ORIGIN}${user.photoUrl}`} alt="" style={{ objectFit: "cover" }} />
    );
  }
  return (
    <span className={cls} aria-hidden>
      {initials(user.name)}
    </span>
  );
}
