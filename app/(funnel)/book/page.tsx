"use client";

import { useEffect } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { SERVICE_CATEGORIES } from "@/lib/catalog";
import { setBookState } from "@/lib/state";
import { CategoryCard } from "@/components/lane/CategoryCard";
import { DemoMemberInit } from "@/components/lane/DemoMemberInit";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: {
    transition: { staggerChildren: 0.04, delayChildren: 0.04 },
  },
};

const item: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

export default function BookCategoryPage() {
  const reduce = useReducedMotion();

  // SELA-NOTE: Phase 2.8e — clear isIncluded on mount. The category step
  // is the start of every fresh booking; any stale flag from a backed-out
  // included flow (e.g., user hit the back arrow after picking HydraFacial
  // via the portal "Use it" path) gets cleared here so the new paid
  // booking doesn't inherit it.
  useEffect(() => {
    setBookState({ isIncluded: false });
  }, []);

  return (
    <section className="flex-1 flex flex-col items-center px-6 md:px-8 py-8 md:py-12">
      <DemoMemberInit />
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[960px] mx-auto"
      >
        <motion.div
          variants={reduce ? undefined : item}
          className="text-center"
        >
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-kicker mb-5 md:mb-6">
            Book a treatment
          </p>
          <h1 className="font-display font-semibold text-text text-[2.25rem] md:text-[3.25rem] leading-[1.05] tracking-[-0.025em]">
            Pick a category.
          </h1>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
        >
          {SERVICE_CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              href={`/book/${cat.id}/services`}
              onSelect={() => setBookState({ categoryId: cat.id })}
            />
          ))}
        </motion.div>

      </motion.div>
    </section>
  );
}
