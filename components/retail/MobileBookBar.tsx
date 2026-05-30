"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Persistent mobile booking bar (<lg only). Coral pill, full width minus
 * margins, fixed to the bottom. Hidden on /book where the lane has its own
 * CTAs and the bar would compete. Slides up once on mount (see globals.css
 * .sela-bookbar keyframe; disabled under prefers-reduced-motion).
 */
const LANE_PREFIXES = ["/book"];

export function MobileBookBar() {
  const pathname = usePathname() ?? "/";
  const onLane = LANE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (onLane) return null;

  return (
    <div
      className="
        sela-bookbar fixed inset-x-0 bottom-0 z-50 lg:hidden
        border-t border-warm-border
        bg-[color:color-mix(in_srgb,var(--color-background)_85%,transparent)]
        px-3 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md
      "
    >
      <Link
        href="/book"
        className="
          motion-tactile group flex h-12 w-full items-center justify-center gap-2
          rounded-full bg-primary px-6
          font-sans text-[15px] font-semibold text-white
          transition-[transform,background-color] duration-200 ease-out
          hover:bg-coral-deep active:scale-[0.98]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
          focus-visible:ring-offset-2 focus-visible:ring-offset-background
        "
      >
        Book a time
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
    </div>
  );
}
