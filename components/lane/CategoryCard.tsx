"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Syringe, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ServiceCategory } from "@/lib/catalog";

// SELA-NOTE: Small Lucide icons next to each category title. Skipping the
// cat-*.jpg files for this surface; photos read awkward at 24px and icons
// are more honest to the boutique-clinic aesthetic.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  injectables: Syringe,
  skin: Sparkles,
  laser: Zap,
};

type CategoryCardProps = {
  category: ServiceCategory;
  href: string;
  onSelect?: () => void;
  className?: string;
};

export function CategoryCard({
  category,
  href,
  onSelect,
  className,
}: CategoryCardProps) {
  const reduce = useReducedMotion();
  const count = category.services.length;
  const Icon = CATEGORY_ICONS[category.id];

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <Link
        href={href}
        onClick={onSelect}
        className="
          group block rounded-[6px] h-full
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-primary/30
          focus-visible:ring-offset-2 focus-visible:ring-offset-background
        "
      >
        <Card
          className={cn(
            "relative h-full bg-surface text-text gap-0 shadow-none",
            "ring-0 rounded-[6px] border-[0.8px] border-warm-border",
            "group-hover:border-primary",
            "transition-[border-color] duration-200 ease-out",
            "flex flex-col items-start",
            "p-5",
          )}
        >
          <div className="flex items-center gap-3">
            {Icon ? (
              <Icon
                size={24}
                strokeWidth={1.5}
                className="text-coral-deep shrink-0"
                aria-hidden
              />
            ) : null}
            <h2 className="font-display text-[24px] font-medium leading-[1.15] tracking-[-0.02em] text-text">
              {category.name}
            </h2>
          </div>
          <p className="mt-1 text-small text-subdued">
            {count} services
          </p>
          <p className="mt-3 text-small text-text/80 leading-snug">
            {category.description}
          </p>

          <div
            className="
              mt-5 inline-flex items-center gap-1.5
              text-small text-text/70 group-hover:text-text
              transition-colors duration-200
            "
          >
            <span>Browse</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
