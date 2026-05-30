"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { config } from "@/lib/config";
import {
  PORTAL_AUTH_KEY,
  SIGN_IN_PERSONA_MEMBER_ID,
  setBookState,
  setSkinSocietyMemberId,
  signOutFully,
} from "@/lib/state";

// SELA-NOTE: Phase 4 — full rebuild of the dashboard. Was a single appointment
// + "Book another visit" card + collapsed past-visits list. Now: upcoming card
// with inline actions (Reschedule / Cancel / Add to calendar), member benefits
// widget, treatment history list with Book-this-again, account in a two-column
// layout. Demo data lives in this file (MOCK_PATIENT / UPCOMING / PAST).

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 10 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

const LEAD_NAME =
  config.practice.providers.find((p) => p.role === "injector")?.name ??
  config.practice.leadPractitioner.name;
const SKIN_NAME =
  config.practice.providers.find((p) => p.role === "skin-specialist")?.name ??
  LEAD_NAME;

type UpcomingAppt = {
  id: string;
  service: string;
  date: string;
  time: string;
  provider: string;
  location: string;
  isoDate: string;
  durationMinutes: number;
};

type PastVisit = {
  id: string;
  service: string;
  date: string;
  provider: string;
  categoryId: string;
  serviceId: string;
};

const MOCK_PATIENT = {
  firstName: "Maya",
  lastName: "Henderson",
  email: "maya.henderson@example.com",
  phone: "(850) 555-0142",
  memberSince: "Mar 2026",
  paymentMethod: "Visa •••• 4242",
  comms: {
    sms: true,
    email: true,
    marketing: false,
  },
  savingsYearToDate: 284,
  includedTreatment: {
    available: 1,
    expires: "June 30",
  },
};

const UPCOMING: UpcomingAppt[] = [
  {
    id: "upcoming-1",
    service: "Botox",
    date: "Fri, June 5",
    time: "10:30 AM",
    provider: LEAD_NAME,
    location: config.practice.address.split("\n")[0],
    isoDate: "2026-06-05",
    durationMinutes: 30,
  },
];

const PAST: PastVisit[] = [
  {
    id: "past-1",
    service: "HydraFacial Deluxe",
    date: "May 8, 2026",
    provider: SKIN_NAME,
    categoryId: "skin",
    serviceId: "hydrafacial-deluxe",
  },
  {
    id: "past-2",
    service: "Botox",
    date: "Feb 22, 2026",
    provider: LEAD_NAME,
    categoryId: "injectables",
    serviceId: "botox",
  },
  {
    id: "past-3",
    service: "Dermaplaning",
    date: "Jan 14, 2026",
    provider: SKIN_NAME,
    categoryId: "skin",
    serviceId: "dermaplaning",
  },
];

// SELA-NOTE: Phase 2.6h — buildIcs / downloadIcs kept for the real
// ics-download wiring on production deploy. The demo now opens
// AddToCalendarDialog instead of triggering a silent download (no UI feedback
// from a download isn't a great demo moment). The helpers below are unused in
// the prototype today.
function buildIcs(appt: UpcomingAppt): string {
  const match = appt.time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let hour = match ? parseInt(match[1], 10) : 9;
  const minute = match ? parseInt(match[2], 10) : 0;
  const ap = match ? match[3].toUpperCase() : "AM";
  if (ap === "PM" && hour !== 12) hour += 12;
  if (ap === "AM" && hour === 12) hour = 0;
  const start = new Date(`${appt.isoDate}T00:00:00`);
  start.setHours(hour, minute, 0, 0);
  const end = new Date(start.getTime() + appt.durationMinutes * 60_000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${config.practice.name}//Portal//EN`,
    "BEGIN:VEVENT",
    `UID:${appt.id}@${new URL(config.practice.marketingUrl).host}`,
    `DTSTAMP:${fmt(start)}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${appt.service} with ${appt.provider}`,
    `LOCATION:${config.practice.name}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadIcs(appt: UpcomingAppt) {
  const ics = buildIcs(appt);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sela-${appt.service.toLowerCase().replace(/\s+/g, "-")}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PortalDashboardPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState<UpcomingAppt | null>(null);
  const [cancelOpen, setCancelOpen] = useState<UpcomingAppt | null>(null);
  const [calendarOpen, setCalendarOpen] = useState<UpcomingAppt | null>(null);

  // SELA-NOTE: Phase 2.5d + 2.7b — demo-only bypass. The portal renders the
  // demo dashboard (MOCK_PATIENT) on every visit, signed in or not. We seed
  // the FULL member-view state (PORTAL_AUTH_KEY + skinSocietyMemberId +
  // bookState.isMember) so the header switches to "Signed in as Maya
  // Henderson", the welcome banner appears across the funnel, and every
  // member-pricing surface lights up. setBookState fires the event only
  // when isMember actually flips, so revisits are quiet.
  // On a production deploy, restore the auth gate:
  //   if (!window.sessionStorage.getItem(PORTAL_AUTH_KEY)) {
  //     router.replace("/portal/sign-in"); return;
  //   }
  // ...and remove the seed lines below.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(PORTAL_AUTH_KEY, "1");
    } catch {
      // ignore
    }
    setSkinSocietyMemberId(SIGN_IN_PERSONA_MEMBER_ID);
    setBookState({ isMember: true });
    setHydrated(true);
  }, []);

  function handleSignOut() {
    // SELA-NOTE: Phase 2.7a — use the atomic helper so all three auth
    // signals come down together.
    signOutFully();
    router.push("/");
  }

  function handleBookAgain(visit: PastVisit) {
    setBookState({
      categoryId: visit.categoryId,
      serviceId: visit.serviceId,
      serviceName: visit.service,
    });
    router.push("/book/time");
  }

  function handleUseIncludedTreatment() {
    // SELA-NOTE: Phase 2.6f — pass ?included=true so the services page can
    // filter to the four eligible treatments (HydraFacial, light peel,
    // dermaplaning, LED light therapy) and render the callout banner.
    router.push("/book/skin/services?included=true");
  }

  if (!hydrated) return <PortalSkeleton />;

  return (
    <section className="flex-1 flex flex-col px-6 md:px-8 py-8 md:py-10">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[860px] mx-auto"
      >
        {/* Top row: greeting + member pill + book CTA */}
        <motion.div
          variants={reduce ? undefined : item}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h1 className="font-display font-semibold text-text text-[2.25rem] md:text-[3rem] leading-[1.05] tracking-[-0.025em]">
              Hi, {MOCK_PATIENT.firstName}.
            </h1>
            <MemberPill />
          </div>
          <Link
            href="/book"
            className="
              motion-tactile inline-flex h-11 items-center justify-center gap-2
              self-start rounded-full bg-primary px-6
              font-sans text-[14px] font-semibold text-white
              transition-colors duration-200 hover:bg-coral-deep
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
          >
            Book a visit
            <ArrowRight />
          </Link>
        </motion.div>

        {/* Upcoming */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10"
        >
          <h2 className="font-display text-h2 font-semibold text-text mb-4">
            Upcoming
          </h2>
          <div className="flex flex-col gap-3">
            {UPCOMING.map((appt) => (
              <div
                key={appt.id}
                className="rounded-xl border border-warm-border bg-surface px-5 py-5 md:px-6 md:py-6"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="font-display text-[1.5rem] leading-tight tracking-tight font-semibold text-text">
                      {appt.service}
                    </p>
                    <p className="mt-1 font-sans text-small text-text/80 tabular-nums">
                      {appt.date} · {appt.time} · {appt.provider}
                    </p>
                    <p className="mt-1 font-sans text-small text-subdued">
                      {appt.location}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-small">
                    <button
                      type="button"
                      onClick={() => setRescheduleOpen(appt)}
                      className="text-text/80 hover:text-text underline-offset-[5px] hover:underline transition-colors"
                    >
                      Reschedule
                    </button>
                    <DotSep />
                    <button
                      type="button"
                      onClick={() => setCancelOpen(appt)}
                      className="text-text/80 hover:text-text underline-offset-[5px] hover:underline transition-colors"
                    >
                      Cancel
                    </button>
                    <DotSep />
                    <button
                      type="button"
                      onClick={() => setCalendarOpen(appt)}
                      className="text-text/80 hover:text-text underline-offset-[5px] hover:underline transition-colors"
                    >
                      Add to calendar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Member benefits widget */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10"
        >
          <h2 className="font-display text-h2 font-semibold text-text mb-4">
            Skin Society
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.4fr_1fr]">
            <div className="rounded-xl border border-warm-border bg-[color:color-mix(in_srgb,var(--color-primary)_6%,var(--color-background))] px-5 py-5 md:px-6 md:py-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral-deep">
                Included treatment
              </p>
              <p className="mt-2 font-display text-[1.5rem] leading-tight tracking-tight font-semibold text-text">
                1 included treatment available this month.
              </p>
              <p className="mt-1.5 font-sans text-small text-subdued tabular-nums">
                Expires {MOCK_PATIENT.includedTreatment.expires}. Choose HydraFacial,
                light peel, dermaplaning, or LED light therapy.
              </p>
              <button
                type="button"
                onClick={handleUseIncludedTreatment}
                className="
                  motion-tactile mt-4 inline-flex h-10 items-center justify-center gap-2
                  rounded-full bg-primary px-5
                  font-sans text-[14px] font-semibold text-white
                  transition-colors duration-200 hover:bg-coral-deep
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
                  focus-visible:ring-offset-2 focus-visible:ring-offset-background
                "
              >
                Use it
                <ArrowRight />
              </button>
            </div>
            <div className="rounded-xl border border-warm-border bg-surface px-5 py-5 md:px-6 md:py-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-subdued">
                Savings year-to-date
              </p>
              <p className="mt-2 font-display text-[2rem] leading-none tracking-tight font-semibold text-text tabular-nums">
                ${MOCK_PATIENT.savingsYearToDate}
              </p>
              <p className="mt-2 font-sans text-small text-subdued leading-snug">
                Member discounts applied to {MOCK_PATIENT.firstName}&apos;s visits
                this year.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Treatment history */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10"
        >
          <h2 className="font-display text-h2 font-semibold text-text mb-4">
            Treatment history
          </h2>
          <div className="flex flex-col gap-2.5">
            {PAST.map((visit) => (
              <div
                key={visit.id}
                className="rounded-xl border border-warm-border bg-surface px-5 py-4 md:px-6 md:py-5"
              >
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="font-display text-[1.125rem] leading-tight tracking-tight font-semibold text-text">
                      {visit.service}
                    </p>
                    <p className="mt-1 font-sans text-small text-subdued tabular-nums">
                      {visit.date} · {visit.provider}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookAgain(visit)}
                    className="self-start text-small text-text/80 hover:text-text underline-offset-[5px] hover:underline transition-colors md:self-center"
                  >
                    Book this again
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Account */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10 pt-6 border-t border-subdued/15"
        >
          <h2 className="font-display text-h2 font-semibold text-text mb-4">
            Account
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-10">
            <AccountSection title="Contact">
              <p className="text-small text-text">
                {MOCK_PATIENT.firstName} {MOCK_PATIENT.lastName}
              </p>
              <p className="mt-1 text-small text-subdued">{MOCK_PATIENT.email}</p>
              <p className="mt-1 text-small text-subdued tabular-nums">
                {MOCK_PATIENT.phone}
              </p>
              <p className="mt-1 text-small text-subdued">
                Member since {MOCK_PATIENT.memberSince}
              </p>
            </AccountSection>
            <AccountSection title="Payment on file">
              <p className="font-mono text-small text-text tabular-nums">
                {MOCK_PATIENT.paymentMethod}
              </p>
              <p className="mt-1 text-small text-subdued">
                Used to hold appointment deposits.
              </p>
            </AccountSection>
            <AccountSection title="Communication">
              <ul className="text-small text-text/85 leading-relaxed">
                <li>SMS reminders {MOCK_PATIENT.comms.sms ? "on" : "off"}</li>
                <li>Email reminders {MOCK_PATIENT.comms.email ? "on" : "off"}</li>
                <li>
                  Marketing emails{" "}
                  {MOCK_PATIENT.comms.marketing ? "on" : "off"}
                </li>
              </ul>
            </AccountSection>
            <AccountSection title="Session">
              <button
                type="button"
                onClick={handleSignOut}
                className="text-small text-text/80 hover:text-text underline-offset-[5px] hover:underline transition-colors"
              >
                Sign out
              </button>
            </AccountSection>
          </div>
        </motion.div>
      </motion.div>

      {rescheduleOpen ? (
        <RescheduleDialog
          appt={rescheduleOpen}
          onClose={() => setRescheduleOpen(null)}
        />
      ) : null}
      {cancelOpen ? (
        <CancelDialog appt={cancelOpen} onClose={() => setCancelOpen(null)} />
      ) : null}
      {calendarOpen ? (
        <AddToCalendarDialog
          appt={calendarOpen}
          onClose={() => setCalendarOpen(null)}
        />
      ) : null}
    </section>
  );
}

function MemberPill() {
  return (
    <span
      className="
        mt-3 inline-flex items-center gap-1.5
        rounded-full border border-coral-deep/30 bg-background/70
        px-3 py-1
        font-mono text-[10px] uppercase tracking-[0.14em] text-coral-deep
      "
    >
      <span aria-hidden className="size-1.5 rounded-full bg-coral-deep" />
      Skin Society member · Active
    </span>
  );
}

function DotSep() {
  return (
    <span aria-hidden className="text-text/30">
      ·
    </span>
  );
}

function ArrowRight() {
  return (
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
  );
}

function AccountSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued mb-2">
        {title}
      </p>
      {children}
    </div>
  );
}

function RescheduleDialog({
  appt,
  onClose,
}: {
  appt: UpcomingAppt;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[480px] bg-surface">
        <DialogHeader>
          <DialogTitle className="font-display text-h2 font-semibold text-text">
            Reschedule appointment
          </DialogTitle>
          <DialogDescription className="text-text/80">
            Pick a new time for {appt.service} with {appt.provider}.
          </DialogDescription>
        </DialogHeader>
        <p className="mt-2 text-small text-text/85 leading-relaxed">
          Currently scheduled for{" "}
          <span className="tabular-nums">
            {appt.date} at {appt.time}
          </span>
          . On the live site this would open the calendar pre-loaded with your
          existing service.
        </p>
        <p className="mt-3 font-mono text-[11px] text-subdued">
          Demo. No changes saved.
        </p>
        <DialogFooter>
          <Button type="button" onClick={onClose}>
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CancelDialog({
  appt,
  onClose,
}: {
  appt: UpcomingAppt;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[480px] bg-surface">
        <DialogHeader>
          <DialogTitle className="font-display text-h2 font-semibold text-text">
            Cancel appointment
          </DialogTitle>
          <DialogDescription className="text-text/80">
            We&apos;ll refund your $50 hold if you cancel 24+ hours ahead.
          </DialogDescription>
        </DialogHeader>
        <p className="mt-2 text-small text-text/85 leading-relaxed">
          {appt.service} on{" "}
          <span className="tabular-nums">
            {appt.date} at {appt.time}
          </span>
          .
        </p>
        <p className="mt-3 font-mono text-[11px] text-subdued">
          Demo. No changes saved.
        </p>
        <DialogFooter>
          <Button type="button" onClick={onClose}>
            Keep appointment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// SELA-NOTE: Phase 2.6h — demo modal replaces the silent .ics download. On
// production deploy, restore the downloadIcs(appt) call from the click
// handler and remove this dialog from the render tree.
function AddToCalendarDialog({
  appt,
  onClose,
}: {
  appt: UpcomingAppt;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[480px] bg-surface">
        <DialogHeader>
          <DialogTitle className="font-display text-h2 font-semibold text-text">
            Add to calendar
          </DialogTitle>
          <DialogDescription className="text-text/80">
            On the live site this would download a calendar invite or open
            your calendar app to add this appointment.
          </DialogDescription>
        </DialogHeader>
        <p className="mt-2 text-small text-text/85 leading-relaxed">
          {appt.service} on{" "}
          <span className="tabular-nums">
            {appt.date} at {appt.time}
          </span>
          .
        </p>
        <p className="mt-3 font-mono text-[11px] text-subdued">
          Demo. No calendar event created.
        </p>
        <DialogFooter>
          <Button type="button" onClick={onClose}>
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PortalSkeleton() {
  // SELA-NOTE: Cream-tinted loading skeleton (not gray, per brief). Fires
  // during the sessionStorage hydration moment so the page doesn't flash
  // an empty frame.
  return (
    <section className="flex-1 flex flex-col px-6 md:px-8 py-8 md:py-10">
      <div className="w-full max-w-[860px] mx-auto animate-pulse">
        <div className="h-12 w-48 rounded bg-warm-border/60" />
        <div className="mt-3 h-5 w-40 rounded bg-warm-border/40" />
        <div className="mt-8 h-32 rounded-xl bg-warm-border/40" />
        <div className="mt-8 h-32 rounded-xl bg-warm-border/40" />
      </div>
    </section>
  );
}
