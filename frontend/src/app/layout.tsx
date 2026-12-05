// Root layout: fonts (Playfair Display for headings, Jost for text), global styles, session and toasts.
import type { Metadata } from "next";
import { Jost, Playfair_Display } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import "@/styles/globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "StyleLease",
  description: "Designer outfits for every occasion, rented.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${jost.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
