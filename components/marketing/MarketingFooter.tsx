"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { config } from "@/lib/config";
import { Wordmark } from "@/components/ui/Wordmark";

function telHref(phone: string): string {
  return "tel:+1" + phone.replace(/\D/g, "");
}

// SELA-NOTE: Privacy / Terms / HIPAA / Accessibility links open a small modal
// instead of a dead `href="#"`. On the live deploy these would be real pages;
// this is a demo, so the modal explains that. Replace with real links when
// the real site exists.
const LEGAL_DOC_NAMES = ["Privacy", "Terms", "HIPAA Notice", "Accessibility"] as const;
type LegalDoc = (typeof LEGAL_DOC_NAMES)[number];

// SELA-NOTE: Phase 2.6e — per-doc copy map. Replaces the prior template
// interpolation (`{openDoc?.toLowerCase()} document`) which produced awkward
// phrases like "privacy document" / "hipaa notice document". Sentence case,
// no trailing "document" word.
const DOC_COPY: Record<LegalDoc, string> = {
  Privacy:
    "On the live site this would link to the practice's privacy policy.",
  Terms:
    "On the live site this would link to the practice's terms of service.",
  "HIPAA Notice":
    "On the live site this would link to the practice's HIPAA notice.",
  Accessibility:
    "On the live site this would link to the practice's accessibility statement.",
};

export function MarketingFooter() {
  const year = new Date().getFullYear();
  const p = config.practice;
  const loc = config.marketing.location;
  const addressLines = p.address.split("\n");
  const [openDoc, setOpenDoc] = useState<LegalDoc | null>(null);

  return (
    <footer className="w-full border-t border-warm-border text-subdued">
      {/* Extra bottom padding on mobile clears the fixed MobileBookBar. */}
      <div className="mx-auto max-w-[1120px] px-6 md:px-10 pt-14 pb-[104px] lg:pb-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <Wordmark size="large" />
            <p className="mt-5 max-w-[30ch] font-sans text-[15px] leading-relaxed text-text/70">
              {p.tagline}
            </p>
          </div>

          <div className="md:text-right">
            <address className="not-italic font-sans text-[15px] leading-relaxed text-subdued">
              {addressLines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </address>
            <a
              href={telHref(p.phone)}
              className="mt-2 inline-block font-sans text-[15px] text-text transition-colors hover:text-coral-deep"
            >
              {p.phone}
            </a>
            <dl className="mt-5 flex flex-col gap-1 md:items-end">
              {loc.hours.map((h) => (
                <div key={h.day} className="flex gap-3">
                  <dt className="font-sans text-[13px] text-subdued">{h.day}</dt>
                  <dd className="font-mono text-[13px] text-text">{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-warm-border pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-sans text-[12px] text-subdued/90">
            &copy; {year} {p.name}. All rights reserved.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2 font-sans text-[12px]">
            {LEGAL_DOC_NAMES.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setOpenDoc(label)}
                className="transition-colors hover:text-text"
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <Dialog open={openDoc !== null} onOpenChange={(open) => !open && setOpenDoc(null)}>
        <DialogContent className="max-w-[440px] bg-surface">
          <DialogHeader>
            <DialogTitle className="font-display text-h2 font-semibold text-text">
              {openDoc}
            </DialogTitle>
            <DialogDescription className="text-text/80">
              Demo notice.
            </DialogDescription>
          </DialogHeader>
          <p className="mt-2 text-small text-text/85 leading-relaxed">
            {openDoc ? DOC_COPY[openDoc] : null} This is a working
            booking-widget demo, so the page itself isn&apos;t built yet.
          </p>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
