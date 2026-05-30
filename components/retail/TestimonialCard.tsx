import type { Testimonial } from "@/lib/config";

/** Two-letter initials from "Sarah K." → "SK". */
function initialsOf(attribution: string): string {
  return attribution
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Retail testimonial card. No avatars (initials in a sage-tinted disc), quote
 * in DM Sans, attribution + neighborhood in DM Mono. Static, no marquee.
 */
export function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-[12px] border border-warm-border bg-surface p-6 md:p-7">
      <div
        className="
          flex size-10 items-center justify-center rounded-full
          bg-[color:color-mix(in_srgb,var(--color-sage)_18%,var(--color-background))]
        "
        aria-hidden
      >
        <span className="font-mono text-[13px] font-medium text-secondary">
          {initialsOf(item.attribution)}
        </span>
      </div>
      <blockquote className="mt-5 flex-1 font-sans text-[16px] leading-relaxed text-text">
        “{item.quote}”
      </blockquote>
      <figcaption className="mt-5 font-mono text-[12px] uppercase tracking-[0.12em] text-subdued">
        {item.attribution}
        <span className="text-subdued/50"> · </span>
        {item.treatment}
      </figcaption>
    </figure>
  );
}
