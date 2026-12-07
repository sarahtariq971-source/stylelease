"use client";
// Search box of the Home and Browse boards (.srch): searching opens Browse with the text in the
// address, keeping the chosen occasion (FR-024, text search on the outfit name).
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function SearchBox({ initial = "", occasion }: { initial?: string; occasion?: string | null }) {
  const router = useRouter();
  const [text, setText] = useState(initial);

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (text.trim()) q.set("search", text.trim());
    if (occasion) q.set("occasion", occasion);
    router.push(`/browse${q.size ? `?${q}` : ""}`);
  }

  return (
    <form role="search" onSubmit={submit} className="srch" style={{ maxWidth: 440, minWidth: 260 }}>
      <Search size={18} strokeWidth={1.5} aria-hidden />
      <input
        type="search"
        value={text}
        maxLength={100}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search lehenga, gharara, maxi…"
        aria-label="Search outfits"
      />
    </form>
  );
}
