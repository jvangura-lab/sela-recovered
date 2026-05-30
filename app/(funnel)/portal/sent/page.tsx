"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { PORTAL_AUTH_KEY, PORTAL_PENDING_KEY } from "@/lib/state";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.42, ease } },
};

export default function PortalSentPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [identifier, setIdentifier] = useState("");

  useEffect(() => {
    const pending = window.sessionStorage.getItem(PORTAL_PENDING_KEY);
    if (!pending) {
      router.replace("/portal/sign-in");
      return;
    }
    setIdentifier(pending);
  }, [router]);

  function handleSkip() {
    window.sessionStorage.setItem(PORTAL_AUTH_KEY, "1");
    window.sessionStorage.removeItem(PORTAL_PENDING_KEY);
    router.push("/portal");
  }

  if (!identifier) return null;

  return (
    <section className="flex-1 flex flex-col items-center justify-center px-6 md:px-8 py-12 md:py-20">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[520px] mx-auto text-center"
      >
        <motion.div variants={reduce ? undefined : item}>
          <div
            className="
              mx-auto mb-6 md:mb-8
              flex items-center justify-center
              size-14 md:size-16 rounded-full
              bg-[color:color-mix(in_srgb,var(--color-secondary)_22%,var(--color-background))]
              ring-1 ring-inset ring-secondary/40
            "
            aria-hidden
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </div>
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-kicker mb-4">
            Sent
          </p>
          <h1 className="font-display font-semibold text-text text-[2.25rem] md:text-[3rem] leading-[1.05] tracking-[-0.025em]">
            Check your inbox.
          </h1>
          <p className="mt-5 md:mt-6 text-body text-text/80 leading-relaxed">
            We sent a sign-in link to{" "}
            <span className="text-text">{identifier}</span>. It expires in 15
            minutes.
          </p>
          <p className="mt-4 text-small text-subdued">
            Click the link in the email to sign in. You can close this tab.
          </p>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : item}
          className="
            mt-12 md:mt-16 rounded-xl
            bg-surface border border-secondary/30
            shadow-none
            p-6 md:p-7 text-left
          "
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-kicker mb-2">
            Demo mode
          </p>
          <p className="text-small text-text/85 leading-relaxed">
            Click below to skip the email and continue as a signed-in user.
          </p>
          <button
            type="button"
            onClick={handleSkip}
            className="
              mt-4 group inline-flex items-center gap-2
              text-small text-text/80 hover:text-text
              transition-colors underline-offset-[5px] hover:underline
            "
          >
            <span>Continue as signed-in user</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
