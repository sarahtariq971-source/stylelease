// "/" Landing page (#75 guest, #76 signed in), F1.
import { Suspense } from "react";
import { LandingPage } from "@/features/landing/LandingPage";

export default function Home() {
  return (
    <Suspense>
      <LandingPage />
    </Suspense>
  );
}
