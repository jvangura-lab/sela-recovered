"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Step = "form" | "authenticating";

type SignInModalProps = {
  open: boolean;
  onClose: () => void;
  /**
   * Fired once the auth animation completes (or immediately on the
   * reduced-motion fast path). Implementations are responsible for
   * setting member state, persisting the persona member id, and firing
   * the welcome toast.
   */
  onSignedIn: () => void;
};

const AUTH_TOTAL_MS = 800;
const AUTH_STAGE_SWITCH_MS = 400;

/**
 * Reads `prefers-reduced-motion` once on mount and stays in sync if the
 * user flips the OS setting mid-session. Used to skip the auth spinner
 * in Step 2 entirely.
 */
function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduce;
}

/**
 * Sign-in modal, mock authentication flow that demonstrates the returning
 * Skin Society member path. Mirrors MembershipJoinModal's centered-overlay
 * shell at a tighter size (max-w-[480px]) since the form has fewer fields
 * than the join flow's payment screen.
 *
 *   form → authenticating → onSignedIn() → close
 *
 * Pre-filled credentials are visible and readOnly so prospects can read
 * the demo persona at a glance. The authenticating step is skipped under
 * prefers-reduced-motion. The actual member-state writes (isMember +
 * SS-2024-105 persona id + welcome toast) happen in `onSignedIn`, kept
 * outside the modal so the caller controls the persona contract.
 */
export function SignInModal({ open, onClose, onSignedIn }: SignInModalProps) {
  const reduce = usePrefersReducedMotion();
  const [step, setStep] = useState<Step>("form");
  const [stageIdx, setStageIdx] = useState(0);

  // Reset to step 1 whenever the modal opens, a previous sign-out that
  // re-opens the modal should start fresh, not on the auth screen.
  useEffect(() => {
    if (!open) return;
    setStep("form");
    setStageIdx(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Auth step, flip the status text halfway through, then complete.
  useEffect(() => {
    if (step !== "authenticating") return;
    let cancelled = false;
    const stageTimer = setTimeout(() => {
      if (!cancelled) setStageIdx(1);
    }, AUTH_STAGE_SWITCH_MS);
    const doneTimer = setTimeout(() => {
      if (cancelled) return;
      onSignedIn();
      onClose();
    }, AUTH_TOTAL_MS);
    return () => {
      cancelled = true;
      clearTimeout(stageTimer);
      clearTimeout(doneTimer);
    };
  }, [step, onSignedIn, onClose]);

  function submit() {
    if (reduce) {
      onSignedIn();
      onClose();
    } else {
      setStageIdx(0);
      setStep("authenticating");
    }
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skin-society-signin-heading"
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-text/40 backdrop-blur-[2px]"
      />
      <div
        className={cn(
          "relative z-10 mx-4 my-6 flex max-h-[92vh] w-full max-w-[480px]",
          "flex-col overflow-hidden rounded-xl border border-warm-border bg-background",
          "shadow-[0_24px_64px_rgba(31,36,34,0.18)]",
        )}
      >
        <div className="flex items-center justify-end border-b border-warm-border px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in"
            className="
              inline-flex h-9 w-9 items-center justify-center
              rounded-full text-subdued hover:bg-warm-border/60 hover:text-text
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
            "
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>

        {step === "form" ? (
          <FormStep onSubmit={submit} />
        ) : (
          <AuthenticatingStep stage={stageIdx} />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1, Form
// ─────────────────────────────────────────────────────────────────────────────

function FormStep({ onSubmit }: { onSubmit: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="overflow-y-auto px-6 py-7 md:px-8 md:py-8"
    >
      <h2
        id="skin-society-signin-heading"
        className="font-display text-[24px] md:text-[26px] font-semibold leading-tight tracking-[-0.02em] text-text"
      >
        Welcome back
      </h2>
      <p className="mt-2 font-sans text-[14px] text-subdued leading-snug">
        Sign in to your Skin Society account.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4">
        <Field label="Email">
          <input
            type="email"
            defaultValue="maya.henderson@example.com"
            readOnly
            aria-label="Email (demo)"
            className="font-sans"
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            defaultValue="demo12345678"
            readOnly
            aria-label="Password (demo)"
            className="font-mono"
          />
        </Field>
      </div>
      <p className="mt-2 font-mono text-[11px] text-subdued">
        Demo mode, pre-filled values, no real authentication.
      </p>

      <button
        type="submit"
        data-step="sign-in"
        className="
          motion-tactile mt-7 inline-flex h-12 w-full items-center justify-center
          rounded-[6px] bg-primary px-6 font-sans text-[14px] font-semibold
          text-white transition-colors duration-200
          hover:bg-coral-deep focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-primary/40
          focus-visible:ring-offset-2 focus-visible:ring-offset-background
        "
      >
        Sign in →
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
        {label}
      </span>
      <div
        className="
          flex h-11 items-center rounded-[6px] border border-warm-border
          bg-surface px-3 text-text [&>input]:w-full [&>input]:bg-transparent
          [&>input]:text-[14px] [&>input]:outline-none [&>input]:placeholder:text-subdued/60
          focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15
        "
      >
        {children}
      </div>
    </label>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2, Authenticating
// ─────────────────────────────────────────────────────────────────────────────

function AuthenticatingStep({ stage }: { stage: number }) {
  const text = stage === 0 ? "Authenticating…" : "Welcome back, Maya";
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
      <div
        aria-hidden
        className="
          size-10 rounded-full border-2 border-warm-border border-t-primary
          animate-spin
        "
      />
      <p
        role="status"
        aria-live="polite"
        className="mt-6 font-sans text-[14px] text-text/85 leading-snug"
      >
        {text}
      </p>
    </div>
  );
}
