import Link from "next/link";
import Image from "next/image";
import { config } from "@/lib/config";

// SELA-NOTE: Phase 2.5b — full-bleed hero (Option A). The prior version was a
// 2-column grid with the image in a rounded card on the right and copy on the
// left, sitting inside a 1120px max-width container with cream gutters. That
// pattern read like a PowerPoint slide. The new hero fills the viewport
// edge-to-edge, with a left-side gradient overlay so the headline holds
// contrast against the image. A small gradient fade strip below the section
// blends into the menu section underneath.

export function ThinHeroStrip() {
  const h = config.marketing.hero;
  const img = config.marketing.images.heroInterior;

  return (
    <>
      <section
        className="
          relative w-full overflow-hidden
          h-[min(60vh,480px)] md:h-[min(78vh,720px)]
        "
        aria-label="Sela Aesthetic Studio"
      >
        <Image
          src={img}
          alt="Inside the Sela Aesthetic Studio: warm, light-filled treatment space"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        {/* Gradient overlay: stronger on mobile to preserve contrast on
            narrow viewports where the headline sits closer to the image. */}
        <div
          aria-hidden
          className="
            absolute inset-0
            bg-gradient-to-r from-[rgba(43,32,28,0.65)] via-[rgba(43,32,28,0.35)] to-transparent
            md:from-[rgba(43,32,28,0.55)] md:via-[rgba(43,32,28,0.2)]
          "
        />
        <div className="relative h-full max-w-[1120px] mx-auto px-6 md:px-10 flex flex-col justify-center">
          <div className="max-w-[28ch]">
            <p className="font-sans text-[12px] uppercase tracking-[0.22em] text-background/75">
              {h.kicker}
            </p>
            <h1 className="mt-3 font-display text-[40px] md:text-[64px] font-semibold leading-[1.04] tracking-[-0.025em] text-background">
              {h.headline}
            </h1>
            <p className="mt-4 max-w-[44ch] font-sans text-[16px] md:text-[18px] leading-relaxed text-background/90">
              {h.subhead}
            </p>
            <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/book"
                className="
                  motion-tactile group inline-flex h-12 items-center justify-center gap-2
                  rounded-full bg-primary px-7
                  font-sans text-[15px] font-semibold text-white
                  transition-[transform,background-color,box-shadow] duration-200 ease-out
                  hover:bg-coral-deep hover:scale-[1.02] hover:shadow-[0_6px_18px_rgba(31,36,34,0.18)]
                  active:scale-[0.96]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60
                  focus-visible:ring-offset-2 focus-visible:ring-offset-transparent
                "
              >
                {h.primaryCta}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="motion-arrow transition-transform duration-200 ease-out group-hover:translate-x-1"
                  aria-hidden
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <a
                href="#menu"
                className="
                  motion-tactile group inline-flex items-center gap-1.5
                  font-sans text-[15px] font-medium text-background/90 hover:text-background
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60
                  focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-[4px]
                "
              >
                {h.secondaryCta}
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="motion-arrow transition-transform duration-200 ease-out group-hover:translate-x-1"
                  aria-hidden
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>
      {/* Gradient fade strip — blends hero bottom into the cream menu section. */}
      <div
        aria-hidden
        className="relative h-12 -mt-12 bg-gradient-to-b from-transparent to-background pointer-events-none"
      />
    </>
  );
}
