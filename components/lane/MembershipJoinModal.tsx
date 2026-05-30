"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { membershipPlan } from "@/lib/config";
import { getServiceById, type Service } from "@/lib/catalog";
import {
  generateSkinSocietyMemberId,
  getBookState,
  getSkinSocietyMemberId,
  setBookState,
  setSkinSocietyMemberId,
} from "@/lib/state";

type Step = "summary" | "account" | "payment" | "processing" | "confirmation";

type MembershipJoinModalProps = {
  open: boolean;
  onClose: () => void;
};

// SELA-NOTE: Phase 2.6a — single demo persona (Maya Henderson) used across
// every sign-in surface and the new-member join flow. Originally split into
// two personas (Mitchell longtime + Morrison new-prospect); collapsed to
// one because the prototype only needs to demo one patient identity. If a
// production deploy ever needs distinct existing-vs-new personas, re-split.
const NEW_MEMBER_PERSONA_EMAIL = "maya.henderson@example.com";

const DEPOSIT_CENTS = 5000;
const PROCESSING_TOTAL_MS = 2500;

const PROCESSING_STAGES = [
  { text: "Processing payment…", durationMs: 1000 },
  { text: "Authorizing card ending in 4242…", durationMs: 800 },
  { text: "Confirming membership…", durationMs: 700 },
] as const;

const BENEFITS: Array<{
  title: string;
  body: string;
}> = [
  {
    title: "One treatment a month",
    body: "Pick HydraFacial, light peel, dermaplaning, or LED. Rolls over up to 60 days.",
  },
  {
    title: "15-20% off everything else",
    body: "Member pricing on every additional injectables and skin service.",
  },
  {
    title: "Priority booking",
    body: "First access to standing appointments and last-minute openings.",
  },
];

function formatDollars(cents: number): string {
  const d = cents / 100;
  return Number.isInteger(d) ? `$${d}.00` : `$${d.toFixed(2)}`;
}

function formatLongDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Reads `prefers-reduced-motion` once on mount and stays in sync if the
 * user flips the OS setting mid-session. Used to skip the processing
 * spinner in Step 3 entirely.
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
 * Multi-step join modal, Stripe-style transaction architecture demo for
 * the Skin Society membership. Triggered from the MembershipUpsellBar
 * sticky strip and from the confirmation page Join CTA.
 *
 * Flow:
 *   summary → account → payment → processing → confirmation → close.
 *
 * No real payment processing, card values are static demo placeholders,
 * clearly labeled. The processing step is skipped under prefers-reduced-motion.
 * isMember + memberId are written at the end so the page underneath only
 * re-renders to member view after the modal closes.
 */
export function MembershipJoinModal({ open, onClose }: MembershipJoinModalProps) {
  const reduce = usePrefersReducedMotion();

  const [step, setStep] = useState<Step>("summary");
  const [processingStageIdx, setProcessingStageIdx] = useState(0);
  const [memberId, setMemberId] = useState<string | null>(null);
  const [serviceCtx, setServiceCtx] = useState<Service | undefined>(undefined);

  // Snapshot the in-flight booking when the modal opens so the price math
  // doesn't change mid-flow if the user has the page state mutated.
  useEffect(() => {
    if (!open) return;
    const s = getBookState();
    if (s.serviceId && s.categoryId) {
      setServiceCtx(getServiceById(s.categoryId, s.serviceId));
    } else {
      setServiceCtx(undefined);
    }
    setStep("summary");
    setProcessingStageIdx(0);
    setMemberId(null);
  }, [open]);

  // ESC closes; do not capture Esc once the user is past Step 2 so the
  // browser default of cancelling inputs still works on the payment form.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Step 3, auto-advance through stage texts, then to Step 4.
  useEffect(() => {
    if (step !== "processing") return;
    let cancelled = false;
    let stageTimer: ReturnType<typeof setTimeout> | undefined;
    let finalTimer: ReturnType<typeof setTimeout> | undefined;

    let elapsed = 0;
    PROCESSING_STAGES.forEach((stage, idx) => {
      elapsed += stage.durationMs;
      if (idx === 0) return;
      stageTimer = setTimeout(() => {
        if (!cancelled) setProcessingStageIdx(idx);
      }, elapsed - stage.durationMs);
    });

    finalTimer = setTimeout(() => {
      if (cancelled) return;
      setStep("confirmation");
    }, PROCESSING_TOTAL_MS);

    return () => {
      cancelled = true;
      if (stageTimer) clearTimeout(stageTimer);
      if (finalTimer) clearTimeout(finalTimer);
    };
  }, [step]);

  // Generate (or reuse) a member ID on entry to Step 4 and persist it so
  // the welcome-back banner has it across reloads in the same session.
  useEffect(() => {
    if (step !== "confirmation") return;
    const existing = getSkinSocietyMemberId();
    const id = existing ?? generateSkinSocietyMemberId();
    setSkinSocietyMemberId(id);
    setMemberId(id);
  }, [step]);

  // Price math, depends on the snapshotted service. When no service is in
  // session (e.g. user joined from the marketing site before picking one),
  // the modal falls back to a flat $0 service line so the architecture
  // still reads correctly.
  const pricing = useMemo(() => {
    const memberSvcCents = serviceCtx
      ? Math.round(
          serviceCtx.priceFromCents *
            (1 - membershipPlan.perCategoryDiscount[serviceCtx.categoryId]),
        )
      : 0;
    const balanceAtAppointmentCents = Math.max(
      memberSvcCents - DEPOSIT_CENTS,
      0,
    );
    const totalTodayCents = membershipPlan.monthlyPriceCents + DEPOSIT_CENTS;
    const nextBillingDate = new Date();
    nextBillingDate.setDate(nextBillingDate.getDate() + 30);
    return {
      memberSvcCents,
      balanceAtAppointmentCents,
      totalTodayCents,
      nextBillingDate,
    };
  }, [serviceCtx]);

  function startProcessing() {
    if (reduce) {
      setStep("confirmation");
    } else {
      setProcessingStageIdx(0);
      setStep("processing");
    }
  }

  function finishJoin() {
    // Flip member state, fire the toast, then close. The page underneath
    // re-renders into member view via the existing sela:membership-change
    // event handler.
    setBookState({ isMember: true });
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sela:toast", {
          detail: {
            message: `Welcome to ${membershipPlan.name}, savings applied`,
          },
        }),
      );
    }
    onClose();
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skin-society-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      <div
        onClick={onClose}
        aria-hidden
        className="absolute inset-0 bg-text/40 backdrop-blur-[2px]"
      />
      <div
        className={cn(
          "relative z-10 mx-4 my-6 flex max-h-[92vh] w-full max-w-[640px]",
          "flex-col overflow-hidden rounded-xl border border-warm-border bg-background",
          "shadow-[0_24px_64px_rgba(31,36,34,0.18)]",
        )}
      >
        {step === "summary" && (
          <SummaryStep
            onClose={onClose}
            onContinue={() => setStep("account")}
          />
        )}
        {step === "account" && (
          <AccountStep
            onClose={onClose}
            onBack={() => setStep("summary")}
            onContinue={() => setStep("payment")}
          />
        )}
        {step === "payment" && (
          <PaymentStep
            onClose={onClose}
            onBack={() => setStep("summary")}
            onPay={startProcessing}
            pricing={pricing}
            service={serviceCtx}
          />
        )}
        {step === "processing" && (
          <ProcessingStep stage={PROCESSING_STAGES[processingStageIdx]?.text} />
        )}
        {step === "confirmation" && (
          <ConfirmationStep
            onClose={onClose}
            onContinue={finishJoin}
            memberId={memberId}
            pricing={pricing}
            service={serviceCtx}
          />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1, Summary
// ─────────────────────────────────────────────────────────────────────────────

function SummaryStep({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <ModalHeader onClose={onClose} />
      <div className="overflow-y-auto px-6 py-6 md:px-8 md:py-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-coral-deep">
          {membershipPlan.monthlyPriceDisplay}
        </p>
        <h2
          id="skin-society-modal-heading"
          className="mt-2 font-display text-[26px] md:text-[30px] font-semibold leading-tight tracking-[-0.02em] text-text"
        >
          Welcome to {membershipPlan.name}
        </h2>
        <p className="mt-2 font-sans text-[14px] text-subdued leading-snug">
          Single tier. {membershipPlan.monthlyPriceDisplay}. Cancel anytime.
        </p>

        <p className="mt-5 max-w-[52ch] font-sans text-[14px] leading-relaxed text-text/85">
          One included treatment a month, plus 15-20% off additional services
          and priority booking.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-lg border border-warm-border bg-surface p-4"
            >
              <p className="font-display text-[14px] font-semibold text-text leading-snug">
                {b.title}
              </p>
              <p className="mt-1.5 font-sans text-[12.5px] leading-snug text-subdued">
                {b.body}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 font-sans text-[12.5px] leading-snug text-subdued">
          Charged today, then every 30 days. You can cancel anytime from your
          member portal.
        </p>

        <button
          type="button"
          onClick={onContinue}
          data-step="continue-to-account"
          className="
            motion-tactile mt-6 inline-flex h-12 w-full items-center justify-center
            rounded-[6px] bg-primary px-6 font-sans text-[14px] font-semibold
            text-white transition-colors duration-200
            hover:bg-coral-deep focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          Continue to account setup →
        </button>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2, Account creation
// ─────────────────────────────────────────────────────────────────────────────

function AccountStep({
  onClose,
  onBack,
  onContinue,
}: {
  onClose: () => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <ModalHeader
        onClose={onClose}
        onBack={onBack}
        backLabel="Back to membership"
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onContinue();
        }}
        className="overflow-y-auto px-6 py-6 md:px-8 md:py-7"
      >
        <h2
          id="skin-society-modal-heading"
          className="font-display text-[22px] md:text-[24px] font-semibold leading-tight tracking-[-0.02em] text-text"
        >
          Create your {membershipPlan.name} account
        </h2>
        <p className="mt-2 font-sans text-[14px] text-subdued leading-snug">
          You&rsquo;ll use this to sign in for future bookings.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4">
          <Field label="Email">
            <input
              type="email"
              defaultValue={NEW_MEMBER_PERSONA_EMAIL}
              readOnly
              aria-label="Email (demo)"
              className="font-sans"
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label="Password">
              <input
                type="password"
                defaultValue="demo12345678"
                readOnly
                aria-label="Password (demo)"
                className="font-mono"
              />
            </Field>
            <Field label="Confirm password">
              <input
                type="password"
                defaultValue="demo12345678"
                readOnly
                aria-label="Confirm password (demo)"
                className="font-mono"
              />
            </Field>
          </div>
        </div>
        <p className="mt-2 font-mono text-[11px] text-subdued">
          Demo mode, pre-filled values, no real account created.
        </p>

        <button
          type="submit"
          data-step="continue-to-payment"
          className="
            motion-tactile mt-6 inline-flex h-12 w-full items-center justify-center
            rounded-[6px] bg-primary px-6 font-sans text-[14px] font-semibold
            text-white transition-colors duration-200
            hover:bg-coral-deep focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          Continue to payment →
        </button>
      </form>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 3, Payment
// ─────────────────────────────────────────────────────────────────────────────

function PaymentStep({
  onClose,
  onBack,
  onPay,
  pricing,
  service,
}: {
  onClose: () => void;
  onBack: () => void;
  onPay: () => void;
  pricing: {
    memberSvcCents: number;
    balanceAtAppointmentCents: number;
    totalTodayCents: number;
    nextBillingDate: Date;
  };
  service: Service | undefined;
}) {
  return (
    <>
      <ModalHeader onClose={onClose} onBack={onBack} backLabel="Back to membership details" />
      <div className="overflow-y-auto px-6 py-6 md:px-8 md:py-7">
        <h2
          id="skin-society-modal-heading"
          className="font-display text-[22px] md:text-[24px] font-semibold leading-tight tracking-[-0.02em] text-text"
        >
          Membership payment
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4">
          <Field label="Card number">
            <input
              type="text"
              defaultValue="4242 4242 4242 4242"
              readOnly
              aria-label="Card number (demo)"
              className="font-mono"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Field label="Expiry">
              <input
                type="text"
                defaultValue="12/29"
                readOnly
                aria-label="Card expiry (demo)"
                className="font-mono"
              />
            </Field>
            <Field label="CVV">
              <input
                type="text"
                defaultValue="123"
                readOnly
                aria-label="Card CVV (demo)"
                className="font-mono"
              />
            </Field>
            <Field label="Billing ZIP">
              <input
                type="text"
                defaultValue="32081"
                readOnly
                aria-label="Billing ZIP (demo)"
                className="font-mono"
              />
            </Field>
          </div>
        </div>
        <p className="mt-2 font-mono text-[11px] text-subdued">
          Demo mode, no real payment processed.
        </p>

        <OrderSummary pricing={pricing} service={service} />

        <button
          type="button"
          onClick={onPay}
          data-step="pay"
          className="
            motion-tactile mt-6 inline-flex h-12 w-full items-center justify-center
            rounded-[6px] bg-primary px-6 font-sans text-[14px] font-semibold
            text-white transition-colors duration-200
            hover:bg-coral-deep focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          Pay {formatDollars(pricing.totalTodayCents)} + book service →
        </button>
      </div>
    </>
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

function OrderSummary({
  pricing,
  service,
}: {
  pricing: {
    memberSvcCents: number;
    balanceAtAppointmentCents: number;
    totalTodayCents: number;
    nextBillingDate: Date;
  };
  service: Service | undefined;
}) {
  return (
    <div className="mt-6 rounded-lg border border-warm-border bg-surface p-5">
      <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
        Today's charges
      </p>
      <div className="mt-2.5 flex flex-col gap-1.5">
        <LineItem
          label={`${membershipPlan.name} membership (first month)`}
          value={formatDollars(membershipPlan.monthlyPriceCents)}
        />
        <LineItem
          label={
            service
              ? `Service deposit (${service.name}, member price applied)`
              : "Service deposit"
          }
          value={formatDollars(DEPOSIT_CENTS)}
        />
      </div>
      <div className="my-3 h-px bg-subdued/20" aria-hidden />
      <LineItem
        label="Total today"
        value={formatDollars(pricing.totalTodayCents)}
        emphasize
      />

      <div className="mt-5">
        <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
          Recurring
        </p>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <LineItem
            label={`${membershipPlan.name} monthly`}
            value={formatDollars(membershipPlan.monthlyPriceCents)}
          />
          <LineItem
            label="Next billing date"
            value={formatLongDate(pricing.nextBillingDate)}
            muted
          />
        </div>
      </div>
    </div>
  );
}

function LineItem({
  label,
  value,
  emphasize,
  muted,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <p
        className={cn(
          "font-sans text-[13px] leading-snug",
          emphasize ? "font-semibold text-text" : "text-text/85",
          muted && "text-subdued",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "font-mono text-[13px] tabular-nums",
          emphasize ? "font-semibold text-text" : "text-text",
          muted && "text-subdued",
        )}
      >
        {value}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 4, Processing
// ─────────────────────────────────────────────────────────────────────────────

function ProcessingStep({ stage }: { stage: string | undefined }) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center px-6 py-12 text-center">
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
        {stage ?? "Processing…"}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 5, Confirmation
// ─────────────────────────────────────────────────────────────────────────────

function ConfirmationStep({
  onClose,
  onContinue,
  memberId,
  pricing,
  service,
}: {
  onClose: () => void;
  onContinue: () => void;
  memberId: string | null;
  pricing: {
    memberSvcCents: number;
    balanceAtAppointmentCents: number;
    totalTodayCents: number;
    nextBillingDate: Date;
  };
  service: Service | undefined;
}) {
  return (
    <>
      <ModalHeader onClose={onClose} />
      <div className="overflow-y-auto px-6 py-6 md:px-8 md:py-7">
        <div
          aria-hidden
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-background animate-in zoom-in-50 fade-in duration-400"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12l5 5L20 7" />
          </svg>
        </div>

        <h2
          id="skin-society-modal-heading"
          className="mt-5 text-center font-display text-[24px] md:text-[26px] font-semibold leading-tight tracking-[-0.02em] text-text"
        >
          Welcome to {membershipPlan.name}
        </h2>
        {memberId && (
          <p className="mt-1.5 text-center font-mono text-[12px] tracking-[0.08em] text-subdued">
            Member ID · <span className="text-text">{memberId}</span>
          </p>
        )}
        <p className="mt-1 text-center font-mono text-[11.5px] tracking-[0.04em] text-subdued">
          Account · <span className="text-text">{NEW_MEMBER_PERSONA_EMAIL}</span>
        </p>

        <div className="mt-6 rounded-lg border border-warm-border bg-surface p-5">
          <div className="flex flex-col gap-1.5">
            <BillingLine
              label={`${membershipPlan.name}, first month`}
              value={formatDollars(membershipPlan.monthlyPriceCents)}
              status="Paid"
            />
            {service && (
              <BillingLine
                label={`Today's booking (${service.name})`}
                value={`${formatDollars(pricing.memberSvcCents)} member price`}
              />
            )}
            <BillingLine
              label="Service deposit (charged today)"
              value={formatDollars(DEPOSIT_CENTS)}
              status="Authorized"
            />
            {service && (
              <BillingLine
                label="Service balance at appointment"
                value={formatDollars(pricing.balanceAtAppointmentCents)}
                muted
              />
            )}
          </div>
          <div className="my-3 h-px bg-subdued/20" aria-hidden />
          <BillingLine
            label="Next billing date"
            value={`${formatLongDate(pricing.nextBillingDate)}, ${formatDollars(membershipPlan.monthlyPriceCents)}`}
            muted
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2 md:grid-cols-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-md border border-warm-border bg-surface px-3 py-2.5"
            >
              <p className="font-display text-[12.5px] font-semibold text-text leading-snug">
                {b.title}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onContinue}
          data-step="continue-to-booking"
          className="
            motion-tactile mt-6 inline-flex h-12 w-full items-center justify-center
            rounded-[6px] bg-primary px-6 font-sans text-[14px] font-semibold
            text-white transition-colors duration-200
            hover:bg-coral-deep focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          Continue to booking confirmation →
        </button>
      </div>
    </>
  );
}

function BillingLine({
  label,
  value,
  status,
  muted,
}: {
  label: string;
  value: string;
  status?: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <p
        className={cn(
          "font-sans text-[13px] leading-snug",
          muted ? "text-subdued" : "text-text/85",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "font-mono text-[13px] tabular-nums",
          muted ? "text-subdued" : "text-text",
        )}
      >
        {value}
        {status && (
          <span className="ml-2 font-sans text-[10px] uppercase tracking-[0.12em] text-coral-deep">
            {status}
          </span>
        )}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared header (× dismiss, optional ← back)
// ─────────────────────────────────────────────────────────────────────────────

function ModalHeader({
  onClose,
  onBack,
  backLabel,
}: {
  onClose: () => void;
  onBack?: () => void;
  backLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-warm-border px-4 py-3">
      <div className="min-w-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="
              inline-flex items-center gap-1.5 font-sans text-[12.5px] text-subdued
              transition-colors duration-200 hover:text-text
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
              rounded-[4px] px-1.5 py-1
            "
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
            <span>{backLabel ?? "Back"}</span>
          </button>
        ) : (
          <span aria-hidden />
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close membership flow"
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
  );
}
