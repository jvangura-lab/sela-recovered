"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import {
  clearBookState,
  getBookState,
  getSkinSocietyMemberId,
  setBookState,
  type BookState,
} from "@/lib/state";
import { getProviderName, getServiceById, type Service } from "@/lib/catalog";
import { config, membershipPlan } from "@/lib/config";
import { useIsMember } from "@/lib/hooks/useIsMember";
import { MembershipJoinModal } from "@/components/lane/MembershipJoinModal";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.42, ease } },
};

function formatLongDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// Convert a 12h clock string ("10:00 AM") + ISO date to UTC start/end Date for .ics.
function toIcsDates(
  isoDate: string,
  time12: string,
  durationMin: number,
): { start: string; end: string } | null {
  if (!isoDate || !time12) return null;
  const m = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const isPm = m[3].toUpperCase() === "PM";
  if (h === 12) h = 0;
  if (isPm) h += 12;
  const start = new Date(`${isoDate}T00:00:00`);
  start.setHours(h, min, 0, 0);
  const end = new Date(start.getTime() + durationMin * 60_000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  return { start: fmt(start), end: fmt(end) };
}

function buildIcs(state: BookState): string | null {
  const dates = toIcsDates(
    state.appointmentDate ?? "",
    state.appointmentTime ?? "",
    state.serviceDuration ?? 0,
  );
  if (!dates) return null;
  const host = new URL(config.practice.marketingUrl).host;
  const uid = `${Date.now()}@${host}`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${config.practice.name}//Booking//EN`,
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dates.start}`,
    `DTSTART:${dates.start}`,
    `DTEND:${dates.end}`,
    `SUMMARY:${state.serviceName ?? `${config.practice.name} appointment`}`,
    `DESCRIPTION:Provider: ${getProviderName(state.providerId ?? "any")}`,
    `LOCATION:${config.practice.name}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function formatDollars(cents: number): string {
  const d = cents / 100;
  return Number.isInteger(d) ? `$${d}` : `$${d.toFixed(2)}`;
}

function suffixOf(priceFromString: string): string {
  const m = priceFromString.match(/\/\w+$/);
  return m ? m[0] : "";
}

export default function ConfirmationPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const isMember = useIsMember();

  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<BookState>({});
  const [joinOpen, setJoinOpen] = useState(false);
  const [memberId, setMemberId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const s = getBookState();
    if (!s.serviceId || !s.appointmentDate || !s.contact) {
      router.replace("/book");
      return;
    }
    setState(s);
    setHydrated(true);
    setMemberId(getSkinSocietyMemberId());
    function onChange() {
      setMemberId(getSkinSocietyMemberId());
    }
    window.addEventListener("sela:membership-change", onChange);
    return () => window.removeEventListener("sela:membership-change", onChange);
  }, [router]);

  // Next-billing date, 30 days out, rendered in the member summary card.
  const nextBillingDisplay = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  const service: Service | undefined =
    state.categoryId && state.serviceId
      ? getServiceById(state.categoryId, state.serviceId)
      : undefined;

  // SELA-NOTE: Phase 2.6b — member upsell now shows a percent only, not a
  // calculated dollar amount. The down-to-the-penny "From $10.20/unit"
  // rendering read as invented-precise math. Member-view (already-applied
  // rate) still uses the cents-based memberDisplay so members see what they
  // actually pay; guest-view shows {servicePrice} + "save N%" pitch.
  // Laser hides the upsell sentence entirely (matches 2.6c's sticky-bar
  // logic: laser isn't part of the membership value prop).
  const memberPricing = service
    ? (() => {
        const discount = membershipPlan.perCategoryDiscount[service.categoryId];
        const memberCents = Math.round(service.priceFromCents * (1 - discount));
        const suffix = suffixOf(service.priceFrom);
        return {
          memberDisplay: `From ${formatDollars(memberCents)}${suffix}`,
          savingsPct: Math.round(discount * 100),
        };
      })()
    : null;
  const showMemberUpsell =
    !!memberPricing && service?.categoryId !== "laser";

  const handleAddToCalendar = useMemo(
    () => () => {
      const ics = buildIcs(state);
      if (!ics) return;
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sela-appointment.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [state],
  );

  function handleBookAnother() {
    // SELA-NOTE: Phase 2.8e — preserve member state across "Book another."
    // Before this fix, clearBookState() also wiped `isMember`, which broke
    // Phase 2.7's auth-state model (a signed-in user clicking Book Another
    // got demoted to guest). Wipe booking-specific fields explicitly and
    // leave isMember alone. isIncluded clears here too so a fresh booking
    // starts on the paid path by default.
    const wasMember = !!state.isMember;
    clearBookState();
    if (wasMember) {
      setBookState({ isMember: true });
    }
    router.push("/book");
  }

  function handleDone() {
    // SELA-NOTE: Phase 2.5 follow-up — was navigating to the external
    // marketing site (`config.practice.marketingUrl`), which is a placeholder
    // domain and 404s in the demo. Routes to the in-app home now so nothing
    // dead-ends.
    router.push("/");
  }

  if (!hydrated) return null;

  const longDate = formatLongDate(state.appointmentDate ?? "");

  return (
    <section className="flex-1 flex flex-col items-center px-6 md:px-8 py-10 md:py-14">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[560px] mx-auto text-center"
      >
        {isMember && memberId && (
          <motion.div
            variants={reduce ? undefined : item}
            className="mb-8 text-left"
          >
            <div
              data-skin-society-summary
              className="
                rounded-xl border border-warm-border
                bg-[color:color-mix(in_srgb,var(--color-primary)_6%,var(--color-background))]
                p-5 md:p-6
              "
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral-deep">
                    {membershipPlan.name} membership
                  </p>
                  <p className="mt-1 font-display text-[18px] font-medium text-text leading-snug">
                    {memberId}
                  </p>
                </div>
                <span
                  className="
                    inline-flex shrink-0 items-center gap-1.5 rounded-full
                    border border-coral-deep/30 bg-background/70 px-2.5 py-1
                    font-mono text-[10px] uppercase tracking-[0.14em] text-coral-deep
                  "
                >
                  <span aria-hidden className="size-1.5 rounded-full bg-coral-deep" />
                  Active
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                <SummaryCardField label="Plan" value={membershipPlan.name} />
                <SummaryCardField
                  label="Billing"
                  value={membershipPlan.monthlyPriceDisplay}
                />
                <SummaryCardField
                  label="Next billing"
                  value={nextBillingDisplay}
                />
              </div>
            </div>
          </motion.div>
        )}

        <motion.div variants={reduce ? undefined : item}>
          <div
            className="
              mx-auto mb-6 md:mb-8
              flex items-center justify-center
              size-14 md:size-16 rounded-full
              bg-primary text-background
            "
            aria-hidden
          >
            <svg
              width="28"
              height="28"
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

          <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-kicker mb-4">
            Confirmed
          </p>
          <h1 className="font-display font-semibold text-text text-[2.5rem] md:text-[3.5rem] leading-[1.05] tracking-[-0.025em]">
            You&apos;re booked.
          </h1>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-10 md:mt-12"
        >
          <div
            className="
              rounded-xl bg-surface border border-warm-border
              shadow-none
              p-6 md:p-7 text-left
            "
          >
            {/* SELA-NOTE: Phase 2.6b + 2.8b/2.8d — three render modes:
                  · isIncluded → "Included treatment" label, no price, no
                    upsell. The visit is part of the membership benefit.
                  · isMember (paid) → applied member rate + "member" tag.
                  · Guest → non-member rate + one-line percent upsell. */}
            <div className="flex flex-col gap-1">
              <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
                Service
              </p>
              <p className="font-display text-[17px] font-medium text-text leading-snug">
                {state.serviceName} · {state.serviceDuration} min
              </p>
              {state.isIncluded ? (
                <p className="mt-1 font-sans text-[13px] text-coral-deep">
                  Included treatment
                </p>
              ) : (
                <>
                  <p className="mt-1 font-mono text-[15px] text-text">
                    {isMember && memberPricing
                      ? memberPricing.memberDisplay
                      : state.servicePrice}
                    {isMember ? (
                      <span className="ml-2 font-sans text-[10px] uppercase tracking-[0.1em] text-coral-deep">
                        member
                      </span>
                    ) : null}
                  </p>
                  {!isMember && showMemberUpsell && memberPricing ? (
                    <p className="mt-2 font-sans text-[13px] text-text/85 leading-snug">
                      {membershipPlan.name} members save{" "}
                      {memberPricing.savingsPct}%.{" "}
                      <button
                        type="button"
                        onClick={() => setJoinOpen(true)}
                        className="underline underline-offset-[3px] text-coral-deep hover:text-text transition-colors"
                      >
                        Join {membershipPlan.name} <span aria-hidden>&rarr;</span>
                      </button>
                    </p>
                  ) : null}
                </>
              )}
            </div>
            <Divider />
            <SummaryLine label="When" value={longDate} />
            <SummaryLine
              label=""
              value={`${state.appointmentTime}`}
              indent
            />
            <Divider />
            <SummaryLine
              label="Provider"
              value={getProviderName(state.providerId ?? "any")}
            />
            <Divider />
            {/* SELA-NOTE: Phase 2.8d — deposit row replaced for included
                visits. No $50 hold to confirm; the policy is the no-show fee
                on the card on file. */}
            {state.isIncluded ? (
              <div className="flex flex-col gap-1">
                <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
                  Terms
                </p>
                <p className="text-body text-text leading-snug">
                  Included in your Skin Society membership.
                </p>
                <p className="text-small text-subdued leading-snug">
                  No-show fee: $35 if you don&apos;t cancel 24 hours ahead.
                </p>
              </div>
            ) : (
              <SummaryLine
                label="Deposit"
                value={`$50 hold confirmed on card ending in ${state.cardLast4 ?? "----"}`}
              />
            )}
          </div>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10 flex flex-col gap-3"
        >
          <Button
            type="button"
            onClick={handleAddToCalendar}
            className="h-12 text-body"
          >
            Add to calendar
          </Button>
          <button
            type="button"
            onClick={handleBookAnother}
            className="
              h-11 rounded-lg
              bg-transparent text-primary border border-primary
              hover:bg-primary hover:text-background
              transition-colors duration-200
              text-body font-medium
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
            "
          >
            Book another service
          </button>
          <button
            type="button"
            onClick={handleDone}
            className="
              mt-2 inline-flex items-center justify-center gap-2
              text-small text-text/70 hover:text-text
              transition-colors duration-200
              underline-offset-[5px] hover:underline
            "
          >
            <span>Done</span>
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </motion.div>

        <motion.p
          variants={reduce ? undefined : item}
          className="mt-10 md:mt-12 text-body text-text/80 leading-relaxed max-w-[42ch] mx-auto"
        >
          See you on <span className="text-text">{longDate}</span>. You&apos;ll
          get a text reminder the day before. Need to move it? Reply to that text
          or call us, we&apos;ll handle it.
        </motion.p>
      </motion.div>
      <MembershipJoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </section>
  );
}

function SummaryLine({
  label,
  value,
  indent,
}: {
  label: string;
  value: string;
  indent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      {label ? (
        <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued shrink-0">
          {label}
        </p>
      ) : (
        <span className="shrink-0" aria-hidden />
      )}
      <p
        className={`text-body text-text text-right ${
          indent ? "opacity-80" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Divider() {
  return <div className="my-3 h-px bg-subdued/20" aria-hidden />;
}

function SummaryCardField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued">
        {label}
      </p>
      <p className="mt-1 font-sans text-[13px] text-text leading-snug">
        {value}
      </p>
    </div>
  );
}
