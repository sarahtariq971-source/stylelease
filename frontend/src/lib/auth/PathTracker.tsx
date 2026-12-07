"use client";
// Reports the current path to AuthProvider. It lives in its own Suspense boundary because reading
// the path outside one stops Next.js from prerendering pages with a dynamic segment (/outfits/[id]).
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function PathTracker({ onChange }: { onChange: (path: string) => void }) {
  const path = usePathname();
  useEffect(() => onChange(path), [path, onChange]);
  return null;
}
