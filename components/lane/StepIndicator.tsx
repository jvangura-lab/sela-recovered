"use client";

import { cn } from "@/lib/utils";

export type Step = { id: string; label: string };

type StepIndicatorProps = {
  steps: Step[];
  currentStepId: string;
  className?: string;
  /**
   * Visual variant. "default" = the shared dot trail. "retail" = Sela's
   * pill-segment treatment (menu segments, not form progress). Structural
   * change only, no flow/state difference. Defaults to "default" so other
   * builds are unaffected.
   */
  variant?: "default" | "retail";
};

function indexOfStep(steps: Step[], id: string): number {
  const i = steps.findIndex((s) => s.id === id);
  return i === -1 ? 0 : i;
}

export function StepIndicator({
  steps,
  currentStepId,
  className,
  variant = "default",
}: StepIndicatorProps) {
  const currentIdx = indexOfStep(steps, currentStepId);
  const total = steps.length;
  const currentLabel = steps[currentIdx]?.label ?? "";
  const progress = ((currentIdx + 1) / total) * 100;

  if (variant === "retail") {
    return (
      <div className={cn("w-full", className)} aria-label="Booking progress">
        <ol className="flex items-end gap-2 md:gap-3">
          {steps.map((step, i) => {
            const state: "done" | "current" | "upcoming" =
              i < currentIdx ? "done" : i === currentIdx ? "current" : "upcoming";
            return (
              <li key={step.id} className="flex flex-1 flex-col gap-2">
                <span
                  className={cn(
                    "h-3 w-full rounded-full transition-colors duration-200",
                    state === "done" && "bg-primary",
                    state === "current" &&
                      "border border-primary bg-[color:color-mix(in_srgb,var(--color-primary)_20%,transparent)]",
                    state === "upcoming" && "border border-warm-border bg-transparent",
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    "hidden font-mono text-[12px] uppercase tracking-[0.1em] md:block",
                    state === "upcoming" ? "text-subdued" : "text-text",
                  )}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
        {/* SELA-NOTE: Phase 2.6 polish — dropped the "Step N of N" textual
            label. The pill row above already conveys progress visually, and
            the current step is named in the desktop label row. The mobile
            label here keeps only the current step name. */}
        <div className="mt-2.5 flex items-baseline justify-end md:hidden">
          <span className="font-mono text-[13px] text-text">{currentLabel}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)} aria-label="Booking progress">
      {/* Mobile compact indicator */}
      <div className="md:hidden">
        <div className="flex items-baseline justify-between">
          <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-subdued">
            Step {currentIdx + 1} of {total}
          </span>
          <span className="font-sans text-small text-text">{currentLabel}</span>
        </div>
        <div
          className="mt-3 h-px w-full bg-subdued/25 overflow-hidden rounded-full"
          aria-hidden
        >
          <div
            className="h-px bg-secondary transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Desktop trail */}
      <div className="hidden md:flex items-center w-full gap-4">
        <span className="shrink-0 font-sans text-[11px] uppercase tracking-[0.18em] text-subdued">
          Step {currentIdx + 1} of {total}
        </span>
        <ol className="flex-1 flex items-center justify-between">
          {steps.map((step, i) => {
            const state: "done" | "current" | "upcoming" =
              i < currentIdx ? "done" : i === currentIdx ? "current" : "upcoming";
            const showConnector = i < total - 1;
            return (
              <li
                key={step.id}
                className="flex-1 flex items-center first:pl-0 last:pr-0"
              >
                <div className="flex items-center gap-3">
                  <StepDot state={state} />
                  <span
                    className={cn(
                      "font-sans text-[11px] uppercase tracking-[0.18em] whitespace-nowrap",
                      state === "current" && "text-text",
                      state === "done" && "text-text/80",
                      state === "upcoming" && "text-subdued",
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {showConnector ? (
                  <div
                    className={cn(
                      "flex-1 h-px mx-4",
                      i < currentIdx ? "bg-primary/40" : "bg-subdued/25",
                    )}
                    aria-hidden
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function StepDot({ state }: { state: "done" | "current" | "upcoming" }) {
  if (state === "done") {
    return (
      <span
        className="
          inline-flex items-center justify-center
          size-6 rounded-full bg-primary text-background
        "
        aria-hidden
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12l5 5L20 7" />
        </svg>
      </span>
    );
  }

  if (state === "current") {
    return (
      <span
        className="
          inline-block size-6 rounded-full
          bg-secondary ring-4 ring-secondary/15
        "
        aria-hidden
      />
    );
  }

  return (
    <span
      className="
        inline-block size-6 rounded-full
        border border-subdued/50 bg-transparent
      "
      aria-hidden
    />
  );
}
