"use client";
// #98 new customer: "Finish your profile" with links to the preferences and measurements tabs,
// shown only while one of them is still empty. "Find your colours" is 8th semester, and the heading
// promises no matches, which are 8th semester too.
import Link from "next/link";
import { useEffect, useState } from "react";
import { usersApi } from "@/lib/api/users";

type Step = { href: string; title: string; text: string };

export function FinishProfile() {
  const [steps, setSteps] = useState<Step[]>([]);

  useEffect(() => {
    Promise.all([usersApi.preferences(), usersApi.measurements()]).then(([p, m]) => {
      const list: Step[] = [];
      if (!p.occasions.length && !p.styles.length && !p.colours.length && !p.size && !p.budget)
        list.push({ href: "/profile?tab=preferences", title: "Add preferences", text: "Occasions, styles, budget" });
      if (m.height === null && m.bust === null && m.waist === null && m.hips === null)
        list.push({ href: "/profile?tab=measurements", title: "Add measurements", text: "Height, bust, waist and hips" });
      setSteps(list);
    }, () => setSteps([]));
  }, []);

  if (steps.length === 0) return null;
  return (
    <div className="wrap" style={{ paddingBottom: 32 }}>
      <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, alignItems: "center" }}>
        <div>
          <span className="kick">Finish your profile</span>
          <h2 className="h2" style={{ marginTop: 6 }}>Two minutes to a better fit</h2>
        </div>
        {steps.map((s) => (
          <Link key={s.href} href={s.href} className="box" style={{ textDecoration: "none", color: "var(--ink)" }}>
            <b className="sm">{s.title}</b>
            <div className="xs mut">{s.text}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
