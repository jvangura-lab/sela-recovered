import Link from "next/link";
import { cn } from "@/lib/utils";
import { config } from "@/lib/config";

/**
 * Practice wordmark, inline horizontal, and a link home. The display word
 * (`primary`) sits in the brand serif; the small-caps subhead (`secondary`)
 * sits to its right, sharing the baseline. Reads from config.practice.wordmark.
 *
 * The whole wordmark routes to `/`, so consumers should render it directly -
 * do NOT wrap it in another <Link>/<a> (that would nest anchors).
 */
type WordmarkProps = {
  /** Visual scale. `large` is for the marketing header; default for funnel. */
  size?: "default" | "large";
  className?: string;
};

export function Wordmark({ size = "default", className }: WordmarkProps) {
  const { primary, secondary } = config.practice.wordmark;

  return (
    <Link
      href="/"
      aria-label={`${config.practice.name}, home`}
      className={cn(
        "inline-flex items-baseline gap-1.5 sm:gap-2 text-text rounded-[6px]",
        "transition-opacity hover:opacity-70",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span
        className={cn(
          "font-display font-medium tracking-[-0.02em] leading-none",
          size === "large"
            ? "text-[1.5rem] md:text-[1.625rem]"
            : "text-[1.375rem] md:text-[1.5rem]",
        )}
      >
        {primary}
      </span>
      <span className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-subdued leading-none whitespace-nowrap">
        {secondary}
      </span>
    </Link>
  );
}
