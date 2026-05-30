import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";

// SELA-NOTE: Phase 2.5a Path B — single-family stack.
// Path A (strip italic from Instrument Serif config) was a no-op visually
// because no display headline ever applied `italic` via class. The cursive
// feel was intrinsic to Instrument Serif's roman cut at 400. Path B drops
// the serif entirely. Hanken Grotesk carries display + body + UI; hierarchy
// comes from weight contrast (H1 bold, H2 semibold), not family contrast.
// `--font-mono` keeps the tabular-nums alias defined in globals.css.
const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${config.practice.name}, ${config.marketing.hero.kicker}`,
  description: config.practice.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(hankenGrotesk.variable, "font-sans")}
    >
      <body className="min-h-dvh flex flex-col bg-background text-text">
        <a
          href="#main-content"
          className="
            sr-only focus:not-sr-only
            focus:fixed focus:top-3 focus:left-3 focus:z-50
            focus:rounded-[6px] focus:px-4 focus:py-2
            focus:bg-primary focus:text-white
            focus:font-sans focus:text-[13px] focus:font-semibold
            focus:outline-none focus:ring-2 focus:ring-primary/30
            focus:ring-offset-2 focus:ring-offset-background
          "
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
