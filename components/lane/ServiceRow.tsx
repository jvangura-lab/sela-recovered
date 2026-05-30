"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Service } from "@/lib/catalog";

// SELA-NOTE: Prices stripped from the menu / step-1 (Phase 3b). They only
// surface at the confirmation step. We show duration + description here.
type ServiceRowProps = {
  service: Service;
  href: string;
  onSelect?: () => void;
};

export function ServiceRow({ service, href, onSelect }: ServiceRowProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -1 }}
      whileTap={reduce ? undefined : { scale: 0.992 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={href}
        onClick={onSelect}
        data-lane-row
        className={cn(
          "group block bg-surface text-text",
          "border-b-[0.8px] border-warm-border",
          "px-2 py-5 md:px-3 md:py-5",
          "transition-colors duration-200",
          "hover:bg-[color:color-mix(in_srgb,var(--color-secondary)_5%,var(--color-surface))]",
          "focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-primary/30",
          "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        <div className="flex items-start gap-4 md:gap-6">
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-[18px] font-medium leading-[1.25] tracking-[-0.005em] text-text">
              {service.name}
            </h3>
            <p className="mt-1 font-sans text-[14px] leading-snug text-subdued">
              {service.durationMinutes} min · {service.description}
            </p>
          </div>

          <div
            className={cn(
              "shrink-0 self-center flex items-center",
              "text-text/30 group-hover:text-text/70",
              "-translate-x-0.5 group-hover:translate-x-0",
              "transition-all duration-200",
            )}
            aria-hidden
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
