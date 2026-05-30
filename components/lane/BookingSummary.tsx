"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

type SummaryItemProps = {
  label: string;
  value: string;
  editHref?: string;
};

function SummaryItem({ label, value, editHref }: SummaryItemProps) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div className="min-w-0">
        <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
          {label}
        </p>
        <p className="mt-1 text-body text-text leading-snug truncate">
          {value}
        </p>
      </div>
      {editHref ? (
        <Link
          href={editHref}
          className="
            shrink-0 self-center font-sans text-small text-text/70
            hover:text-text underline-offset-[5px] hover:underline
            transition-colors duration-200
          "
        >
          Edit
        </Link>
      ) : null}
    </div>
  );
}

type BookingSummaryProps = {
  items: SummaryItemProps[];
  className?: string;
  variant?: "strip" | "block";
};

export function BookingSummary({
  items,
  className,
  variant = "strip",
}: BookingSummaryProps) {
  return (
    <div
      data-lane-summary
      className={cn(
        "w-full rounded-xl bg-surface border border-warm-border",
        "shadow-none",
        variant === "strip" ? "p-4 md:p-5" : "p-5 md:p-6",
        className,
      )}
    >
      <div className={cn("flex flex-col", variant === "strip" ? "gap-3" : "gap-4")}>
        {items.map((item, i) => (
          <div key={item.label}>
            {i > 0 ? (
              <div className="mb-3 md:mb-4 h-px bg-subdued/20" aria-hidden />
            ) : null}
            <SummaryItem {...item} />
          </div>
        ))}
      </div>
    </div>
  );
}
