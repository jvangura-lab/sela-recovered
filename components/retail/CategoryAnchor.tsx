"use client";

import { cn } from "@/lib/utils";

export type AnchorItem = { id: string; label: string; count: number };

/**
 * Sticky in-menu category jump nav. A row of tap-friendly pills that anchor
 * to each category group in the PriceMenu. Sticks just below the marketing
 * header. Sage dot indicators (the cool secondary accent) keep coral reserved
 * for the booking CTAs.
 */
export function CategoryAnchor({ items }: { items: AnchorItem[] }) {
  return (
    <div className="sticky top-[64px] z-30 -mx-6 mb-10 border-y border-warm-border bg-background/85 px-6 py-3 backdrop-blur-md md:top-[80px] md:mx-0 md:rounded-[12px] md:border md:px-4">
      <ul className="flex items-center gap-2 overflow-x-auto md:gap-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it) => (
          <li key={it.id} className="shrink-0">
            <a
              href={`#${it.id}`}
              className={cn(
                "motion-tactile inline-flex items-center gap-2 rounded-full",
                "border border-warm-border bg-surface px-4 py-2",
                "font-sans text-[13px] font-medium text-text",
                "transition-colors duration-200 hover:border-secondary/50",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              )}
            >
              <span
                className="size-1.5 rounded-full bg-secondary"
                aria-hidden
              />
              {it.label}
              <span className="font-mono text-[11px] text-subdued">{it.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
