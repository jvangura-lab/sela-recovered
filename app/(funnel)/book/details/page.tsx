"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BookingSummary } from "@/components/lane/BookingSummary";
import { Field } from "@/components/lane/Field";
import { getBookState, setBookState } from "@/lib/state";
import { getProviderName } from "@/lib/catalog";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },
};

type Errors = Partial<{
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
}>;

// SELA-NOTE: Demo persona. Visible-to-medspa-owner demo data the form is
// pre-filled with — they should click through without typing. Editable in
// case they want to see how the form responds.
const DEMO_CONTACT = {
  firstName: "Maya",
  lastName: "Henderson",
  email: "maya.henderson@example.com",
  phone: "(850) 555-0142",
  dateOfBirth: "1991-04-12",
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatLongDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function DetailsPage() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const [hydrated, setHydrated] = useState(false);
  // SELA-NOTE: Phase 2.8c — isIncluded snapshotted into local state at mount
  // so the payment-section + Confirm-button branches don't churn if book
  // state mutates mid-flow.
  const [isIncluded, setIsIncluded] = useState(false);
  const [summary, setSummary] = useState({
    serviceName: "",
    serviceDuration: 0,
    servicePrice: "",
    appointmentDate: "",
    appointmentTime: "",
    providerName: "",
  });

  useEffect(() => {
    const s = getBookState();
    if (!s.serviceId || !s.appointmentDate || !s.appointmentTime) {
      router.replace("/book");
      return;
    }
    setSummary({
      serviceName: s.serviceName ?? "",
      serviceDuration: s.serviceDuration ?? 0,
      servicePrice: s.servicePrice ?? "",
      appointmentDate: s.appointmentDate,
      appointmentTime: s.appointmentTime,
      providerName: getProviderName(s.providerId ?? "any"),
    });
    setIsIncluded(!!s.isIncluded);
    if (s.contact) {
      setFirstName(s.contact.firstName);
      setLastName(s.contact.lastName);
      setEmail(s.contact.email);
      setPhone(s.contact.phone);
      setDateOfBirth(s.contact.dateOfBirth);
    }
    setHydrated(true);
  }, [router]);

  // SELA-NOTE: Phase 3c — pre-fill the form with the demo persona so a medspa
  // owner can click through the booking flow without typing. Still editable.
  const [firstName, setFirstName] = useState<string>(DEMO_CONTACT.firstName);
  const [lastName, setLastName] = useState<string>(DEMO_CONTACT.lastName);
  const [email, setEmail] = useState<string>(DEMO_CONTACT.email);
  const [phone, setPhone] = useState<string>(DEMO_CONTACT.phone);
  const [dateOfBirth, setDateOfBirth] = useState<string>(DEMO_CONTACT.dateOfBirth);

  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): Errors {
    const e: Errors = {};
    if (!firstName.trim()) e.firstName = "Required";
    if (!lastName.trim()) e.lastName = "Required";
    if (!email.trim()) e.email = "Required";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email";
    if (!phone.trim()) e.phone = "Required";
    else if (phone.replace(/\D/g, "").length < 10)
      e.phone = "Enter a 10-digit phone number";
    if (!dateOfBirth) e.dateOfBirth = "Required";
    return e;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Auto-focus the first invalid field (scrolls into view via focus) so
      // screen-reader users hear the error label and sighted users see it.
      const firstKey = Object.keys(errs)[0];
      const wrapper = document.querySelector(`[data-field="${firstKey}"]`);
      const focusable = wrapper?.querySelector<HTMLElement>(
        'input, textarea, [tabindex="0"]',
      );
      if (focusable && "focus" in focusable) {
        focusable.focus({ preventScroll: false });
      } else if (wrapper && "scrollIntoView" in wrapper) {
        (wrapper as HTMLElement).scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }
    setSubmitting(true);
    setBookState({
      contact: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        dateOfBirth,
      },
      // SELA-NOTE: Demo card on file. The form no longer collects card details.
      cardLast4: "4242",
    });
    // Simulate a brief network round-trip so the button state reads.
    setTimeout(() => {
      router.push("/book/confirmation");
    }, 600);
  }

  const summaryItems = useMemo(
    () => [
      {
        label: "Service",
        value: `${summary.serviceName} · ${summary.serviceDuration} min`,
        editHref: "/book",
      },
      {
        label: "When",
        value: `${formatLongDate(summary.appointmentDate)} at ${summary.appointmentTime}`,
        editHref: "/book/time",
      },
      {
        label: "Provider",
        value: summary.providerName,
        editHref: "/book/time",
      },
    ],
    [summary],
  );

  if (!hydrated) return null;

  return (
    <section className="flex-1 flex flex-col px-6 md:px-8 py-6 md:py-10">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[640px] mx-auto"
      >
        <motion.div variants={reduce ? undefined : item}>
          <BookingSummary items={summaryItems} variant="block" />
        </motion.div>

        <form onSubmit={handleSubmit} noValidate>
          {/* SELA-NOTE: Phase 3c demo callout. Sits above the form, cream tone
              + slightly darker border, no alert chrome. Tells the medspa
              owner why the form is pre-filled. */}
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
                This is a live demo.
              </strong>{" "}
              We&apos;ve filled in sample info so you can preview the full
              booking experience without typing. On your real site, this is
              where your patient enters their details.
            </p>
          </motion.div>

          {/* Contact information */}
          <motion.div
            variants={reduce ? undefined : item}
            className="mt-8 md:mt-10"
          >
            <h2 className="font-display text-h2 font-semibold text-text">
              Contact information
            </h2>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              <Field
                id="firstName"
                label="First name"
                value={firstName}
                onChange={setFirstName}
                error={errors.firstName}
                autoComplete="given-name"
              />
              <Field
                id="lastName"
                label="Last name"
                value={lastName}
                onChange={setLastName}
                error={errors.lastName}
                autoComplete="family-name"
              />
              <Field
                id="email"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                error={errors.email}
                autoComplete="email"
                className="md:col-span-2"
              />
              <Field
                id="phone"
                label="Phone"
                type="tel"
                value={phone}
                onChange={setPhone}
                error={errors.phone}
                autoComplete="tel"
              />
              <Field
                id="dateOfBirth"
                label="Date of birth"
                type="date"
                value={dateOfBirth}
                onChange={setDateOfBirth}
                error={errors.dateOfBirth}
                helper="Required for patient record."
                autoComplete="bday"
              />
            </div>
          </motion.div>

          {/* SELA-NOTE: Phase 2.8c — payment section has two branches:
              · Default ("Payment hold"): $50 deposit semantics.
              · isIncluded ("Included treatment"): no-show fee semantics.
              The stored-card row is identical in both — even an included
              visit needs a card on file for no-show fee enforcement. */}
          <motion.div
            variants={reduce ? undefined : item}
            className="mt-8 md:mt-10"
          >
            <h2 className="font-display text-h2 font-semibold text-text">
              {isIncluded ? "Included treatment" : "Payment hold"}
            </h2>
            {isIncluded ? (
              <p className="mt-3 text-body text-text/85 leading-relaxed">
                This visit is included in your Skin Society membership. We
                keep your card on file for no-show protection. A{" "}
                <strong className="font-medium">$35</strong> no-show fee
                applies if you don&apos;t cancel 24 hours ahead.
              </p>
            ) : (
              <p className="mt-3 text-body text-text/85 leading-relaxed">
                We hold <strong className="font-medium">$50</strong> on your
                card to confirm your spot. Refundable if you cancel 24 hours
                before, applied to your visit if you come in.
              </p>
            )}

            {/* SELA-NOTE: Phase 3c — stored-card row replaces the card-number /
                expiry / CVV inputs. Same row in both payment-section branches;
                included visits still need a card on file (no-show fee). */}
            <div className="mt-6 flex items-center gap-4 rounded-xl border border-warm-border bg-surface px-5 py-4">
              <div
                aria-hidden
                className="
                  flex h-10 w-14 shrink-0 items-center justify-center
                  rounded-[6px] border border-warm-border bg-background
                  font-mono text-[11px] font-semibold tracking-[0.18em] text-text/80
                "
              >
                VISA
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[14px] text-text tabular-nums">
                  Visa •••• 4242
                </p>
                <p className="mt-0.5 font-sans text-[12px] text-subdued">
                  Demo card on file. No real charge.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Policy + Submit */}
          <motion.div
            variants={reduce ? undefined : item}
            className="mt-8 md:mt-10"
          >
            {/* SELA-NOTE: Phase 3d — policy checkbox is pre-checked and
                non-interactive. Layout fidelity without forcing a demo visitor
                to agree to anything from a stranger. */}
            <div
              className="flex items-start gap-3 select-none"
              aria-readonly
            >
              <input
                type="checkbox"
                checked
                readOnly
                disabled
                aria-label="Cancellation policy (pre-agreed in demo)"
                className="
                  mt-1 size-4 rounded
                  border-subdued/50 text-primary
                  cursor-default opacity-80
                "
              />
              <span className="text-small text-text/85 leading-snug">
                I agree to the practice&apos;s{" "}
                <PolicyDialog isIncluded={isIncluded}>
                  <button
                    type="button"
                    className="underline underline-offset-4 decoration-text/30 hover:decoration-text"
                  >
                    cancellation policy
                  </button>
                </PolicyDialog>
                .
              </span>
            </div>

            <div className="mt-8 flex justify-center">
              <Button
                type="submit"
                disabled={submitting}
                className="min-w-[300px] h-12 px-6 text-body"
              >
                {submitting
                  ? "Confirming…"
                  : isIncluded
                    ? "Confirm appointment"
                    : "Confirm, $50 hold"}
              </Button>
            </div>

            <p className="mt-5 text-small text-subdued text-center max-w-[44ch] mx-auto leading-snug">
              You&apos;ll receive a confirmation by email and text. We&apos;ll send
              a reminder 24 hours before your appointment.
            </p>
          </motion.div>
        </form>
      </motion.div>
    </section>
  );
}

// SELA-NOTE: Phase 2.8c — two policy bodies, picked by isIncluded. Included
// visits don't have a deposit to refund; the policy is a no-show fee.
function PolicyDialog({
  children,
  isIncluded,
}: {
  children: React.ReactNode;
  isIncluded: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[520px] bg-surface">
        <DialogHeader>
          <DialogTitle className="font-display text-h2 font-semibold text-text">
            Cancellation policy
          </DialogTitle>
          <DialogDescription className="text-text/80">
            How we handle changes and cancellations.
          </DialogDescription>
        </DialogHeader>
        {isIncluded ? (
          <div className="mt-4 space-y-3 text-small text-text/85 leading-relaxed">
            <p>
              This visit is included in your Skin Society membership and has
              no deposit. Reschedule or cancel up to{" "}
              <strong className="font-medium">24 hours</strong> before the
              start time without any charge.
            </p>
            <p>
              Cancellations made less than 24 hours in advance, or no-shows,
              are billed a <strong className="font-medium">$35</strong>{" "}
              no-show fee on the card on file.
            </p>
            <p>
              For medical or family emergencies, please call the office and
              we&apos;ll make accommodations on a case-by-case basis.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-small text-text/85 leading-relaxed">
            <p>
              You can reschedule or cancel your appointment up to{" "}
              <strong className="font-medium">24 hours</strong> before the
              start time without any charge. Your $50 deposit will be
              refunded to the original payment method within 3 to 5 business
              days.
            </p>
            <p>
              Cancellations made less than 24 hours in advance, or no-shows,
              forfeit the $50 deposit.
            </p>
            <p>
              For medical or family emergencies, please call the office and
              we&apos;ll make accommodations on a case-by-case basis.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
