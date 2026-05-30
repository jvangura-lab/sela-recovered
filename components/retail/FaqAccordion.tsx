"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/lib/config";

/**
 * Retail FAQ accordion. DM Sans questions, slate answers, a coral chevron
 * that rotates 180° on open, smooth height via grid-rows. Coral indicator is
 * the deep coral (#A85940) for AA on the blush canvas.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-warm-border">
      {items.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={item.question} className="border-b border-warm-border">
            <h3>
              <button
                type="button"
                onClick={() => setOpenIndex(open ? null : i)}
                aria-expanded={open}
                className="
                  group flex w-full items-center justify-between gap-6 py-5 text-left
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
                  focus-visible:ring-offset-2 focus-visible:ring-offset-background
                "
              >
                <span className="font-sans text-[18px] font-medium leading-snug text-text">
                  {item.question}
                </span>
                <span className="shrink-0 text-coral-deep" aria-hidden>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn(
                      "transition-transform duration-200 ease-out",
                      open ? "rotate-180" : "rotate-0",
                    )}
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-[250ms] ease-out",
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-10 font-sans text-[16px] leading-relaxed text-subdued">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
