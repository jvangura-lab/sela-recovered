"use client";

import { useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { getCategoryById } from "@/lib/catalog";
import { setBookState } from "@/lib/state";
import { ServiceRow } from "@/components/lane/ServiceRow";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },
};

// SELA-NOTE: Phase 2.6f — the four services included in the Skin Society
// monthly treatment benefit. When the services page is opened with
// `?included=true` (from the portal's "Use it" CTA), we filter to these IDs
// and surface a callout banner. Kept in sync with the membership benefits
// list in lib/config.ts → marketing.membershipCallout.
const INCLUDED_TREATMENT_IDS = new Set([
  "hydrafacial",
  "chemical-peel-light",
  "dermaplaning",
  "led-light-therapy",
]);

export default function ServicesPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();

  const categoryId = (params?.categoryId as string) ?? "";
  const category = getCategoryById(categoryId);
  const includedMode = searchParams?.get("included") === "true";

  useEffect(() => {
    if (!category) {
      router.replace("/book");
      return;
    }
    setBookState({ categoryId: category.id });
  }, [category, router]);

  if (!category) {
    return null;
  }

  const services = includedMode
    ? category.services.filter((s) => INCLUDED_TREATMENT_IDS.has(s.id))
    : category.services;

  return (
    <section className="flex-1 flex flex-col px-6 md:px-8 py-8 md:py-10">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[720px] mx-auto"
      >
        <motion.div variants={reduce ? undefined : item}>
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-kicker mb-3 md:mb-4">
            {services.length} {services.length === 1 ? "service" : "services"}
          </p>
          <h1 className="font-display font-semibold text-text text-[2.25rem] md:text-[3rem] leading-[1.05] tracking-[-0.025em]">
            {category.name}
          </h1>
          <p className="mt-3 md:mt-4 text-body text-subdued max-w-[52ch]">
            {category.description}
          </p>
        </motion.div>

        {includedMode ? (
          // SELA-NOTE: Phase 2.6f — callout banner above the service list when
          // the page is opened via the portal's "Use it" CTA. Same cream tone
          // as the demo callout on /book/details.
          <motion.div
            variants={reduce ? undefined : item}
            className="
              mt-6 md:mt-8
              rounded-xl border border-warm-border
              bg-[color:color-mix(in_srgb,var(--color-secondary)_5%,var(--color-surface))]
              px-5 py-4 md:px-6 md:py-5
            "
          >
            <p className="font-sans text-[14px] leading-relaxed text-text/85">
              <strong className="font-semibold text-text">
                Your included treatment this month.
              </strong>{" "}
              Pick one. Skin Society members get one of these on us every month.
            </p>
          </motion.div>
        ) : null}

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-6 md:mt-8 flex flex-col gap-3 md:gap-3.5"
        >
          {services.map((service) => (
            <motion.div
              key={service.id}
              variants={reduce ? undefined : item}
            >
              <ServiceRow
                service={service}
                href="/book/time"
                onSelect={() =>
                  // SELA-NOTE: Phase 2.8a — isIncluded mirrors the
                  // ?included=true query param so the rest of the funnel
                  // knows whether to apply "included monthly treatment"
                  // semantics. Explicitly set false on the regular path so
                  // a stale flag from a backed-out included booking can't
                  // leak into a new paid one.
                  setBookState({
                    serviceId: service.id,
                    serviceName: service.name,
                    servicePrice: service.priceFrom,
                    serviceDuration: service.durationMinutes,
                    isIncluded: includedMode,
                  })
                }
              />
            </motion.div>
          ))}
        </motion.div>

      </motion.div>
    </section>
  );
}
