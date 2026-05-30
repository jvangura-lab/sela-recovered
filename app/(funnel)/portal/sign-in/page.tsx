"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/lane/Field";
import {
  DEMO_PATIENT,
  PORTAL_AUTH_KEY,
  PORTAL_PENDING_KEY,
  SIGN_IN_PERSONA_MEMBER_ID,
  setBookState,
  setSkinSocietyMemberId,
} from "@/lib/state";

// SELA-NOTE: Phase 2.5 follow-up — the sign-in form is pre-filled with the
// demo persona (Maya Henderson) and the submit button reads "Sign in with
// demo account". Medspa owners reviewing the demo don't have to type a fake
// email or wait for a magic-link round-trip; one click lands them on
// /portal. The password path is the default (was magic-link by default).
// On a production deploy, remove the DEMO_PASSWORD constant, swap the
// useState initializers back to "", and revert the button copy.
const DEMO_PASSWORD = "demo12345678";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s()+\-]{7,}$/;

export default function PortalSignInPage() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const [identifier, setIdentifier] = useState<string>(DEMO_PATIENT.email);
  const [usePassword, setUsePassword] = useState(true);
  const [password, setPassword] = useState<string>(DEMO_PASSWORD);
  const [errors, setErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): { identifier?: string; password?: string } {
    const e: typeof errors = {};
    const id = identifier.trim();
    if (!id) e.identifier = "Required";
    else if (!EMAIL_RE.test(id) && !PHONE_RE.test(id))
      e.identifier = "Enter a valid email or phone number";
    if (usePassword && password.length < 6)
      e.password = "Enter your password (6+ characters)";
    return e;
  }

  function focusFirstInvalid(errs: typeof errors) {
    const firstKey = Object.keys(errs)[0];
    const wrapper = document.querySelector(`[data-field="${firstKey}"]`);
    const focusable = wrapper?.querySelector<HTMLElement>(
      'input, textarea, [tabindex="0"]',
    );
    if (focusable && "focus" in focusable) {
      focusable.focus();
    }
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstInvalid(errs);
      return;
    }
    setSubmitting(true);
    if (usePassword) {
      // Demo mode: accept any 6+ character password.
      // SELA-NOTE: Phase 2.7b — seed full member-view state (PORTAL_AUTH_KEY
      // + skinSocietyMemberId + bookState.isMember) so signing in lights up
      // the welcome banner and member-pricing surfaces, matching the demo
      // bypass on /portal. setBookState fires sela:membership-change.
      window.sessionStorage.setItem(PORTAL_AUTH_KEY, "1");
      setSkinSocietyMemberId(SIGN_IN_PERSONA_MEMBER_ID);
      setBookState({ isMember: true });
      setTimeout(() => router.push("/portal"), 400);
    } else {
      window.sessionStorage.setItem(PORTAL_PENDING_KEY, identifier.trim());
      setTimeout(() => router.push("/portal/sent"), 400);
    }
  }

  return (
    <section className="flex-1 flex flex-col items-center justify-center px-6 md:px-8 py-10 md:py-14">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[440px] mx-auto"
      >
        <motion.div
          variants={reduce ? undefined : item}
          className="text-center"
        >
          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-kicker mb-5">
            Patient portal
          </p>
          <h1 className="font-display font-semibold text-text text-[2.25rem] md:text-[3rem] leading-[1.05] tracking-[-0.025em]">
            Hey, welcome back.
          </h1>
          <p className="mt-4 md:mt-5 text-body text-subdued">
            {usePassword
              ? "We've pre-filled the demo account. Sign in to preview the patient dashboard."
              : "We'll send you a sign-in link by email."}
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} noValidate className="mt-10 md:mt-12">
          <motion.div
            variants={reduce ? undefined : item}
            className="flex flex-col gap-4"
          >
            <Field
              id="identifier"
              label="Email or phone number"
              value={identifier}
              onChange={setIdentifier}
              error={errors.identifier}
              autoComplete="username"
              inputMode="email"
            />
            {usePassword ? (
              <Field
                id="password"
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                error={errors.password}
                autoComplete="current-password"
              />
            ) : null}
          </motion.div>

          <motion.div
            variants={reduce ? undefined : item}
            className="mt-8 flex flex-col items-center gap-4"
          >
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 text-body"
            >
              {submitting
                ? "Signing in…"
                : usePassword
                  ? "Sign in with demo account"
                  : "Send me a sign-in link"}
            </Button>

            {usePassword ? (
              <p className="font-mono text-[11px] text-subdued">
                Demo mode. No real authentication.
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setUsePassword((v) => !v);
                setErrors({});
              }}
              className="
                text-small text-text/70 hover:text-text
                transition-colors underline-offset-[5px] hover:underline
              "
            >
              {usePassword
                ? "Send me a sign-in link instead"
                : "Or, sign in with password"}
            </button>
          </motion.div>
        </form>

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-10 md:mt-12 pt-6 border-t border-subdued/15 text-center"
        >
          <Link
            href="/book"
            className="
              group inline-flex items-center gap-2
              text-small text-text/60 hover:text-text
              transition-colors underline-offset-[5px] hover:underline
            "
          >
            <span>Don&apos;t have an account? Start a new booking</span>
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
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
