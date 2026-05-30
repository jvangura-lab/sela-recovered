"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { config } from "@/lib/config";
import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/utils";
import { DEMO_PATIENT, PORTAL_AUTH_KEY, signOutFully } from "@/lib/state";

// SELA-NOTE: Phase 2.5 follow-up — the marketing header mirrors the funnel
// header's signed-in state. When PORTAL_AUTH_KEY is set, "View patient
// dashboard" becomes "Signed in as Maya Henderson · Sign out".

export function MarketingHeader() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setMounted(true);
    function syncAuthed() {
      try {
        setAuthed(!!window.sessionStorage.getItem(PORTAL_AUTH_KEY));
      } catch {
        setAuthed(false);
      }
    }
    syncAuthed();
    window.addEventListener("sela:membership-change", syncAuthed);
    return () =>
      window.removeEventListener("sela:membership-change", syncAuthed);
  }, []);

  function handleSignOut() {
    // SELA-NOTE: Phase 2.7a — signOutFully clears all three auth signals
    // and fires sela:membership-change. The syncAuthed listener picks up
    // the change without a manual setAuthed.
    signOutFully();
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background/90 backdrop-blur-md border-b-[0.8px] border-warm-border">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10 h-[64px] md:h-[80px] flex items-center justify-between gap-6">
        <Wordmark size="large" />

        <nav
          className="hidden md:flex items-center gap-9"
          aria-label="Primary"
        >
          {config.marketing.nav.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={cn(
                "font-sans text-[14px] font-medium",
                "text-text/70 transition-colors hover:text-text",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {mounted && authed ? (
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/portal"
                className="font-sans text-[13px] text-subdued hover:text-text transition-colors whitespace-nowrap"
              >
                <span className="text-text/70">Signed in as </span>
                <span className="text-text">
                  {DEMO_PATIENT.firstName} {DEMO_PATIENT.lastName}
                </span>
              </Link>
              <span aria-hidden className="h-4 w-px bg-subdued/30" />
              <button
                type="button"
                onClick={handleSignOut}
                className="font-sans text-[13px] text-subdued hover:text-text transition-colors whitespace-nowrap"
              >
                Sign out
              </button>
            </div>
          ) : (
            /* SELA-NOTE: Phase 2.5d demo-only link. Remove on production deploy. */
            <Link
              href="/portal"
              className="
                hidden md:inline-block
                font-sans text-[13px] text-subdued
                hover:text-text transition-colors whitespace-nowrap
              "
            >
              View patient dashboard
            </Link>
          )}
          <Link
            href="/book"
            className="
              motion-tactile inline-flex items-center justify-center
              h-10 md:h-11 px-5 md:px-6 rounded-full
              bg-primary text-white
              font-sans text-[14px] font-semibold
              transition-[transform,background-color] duration-200 ease-out
              hover:bg-coral-deep active:scale-[0.97]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
          >
            {config.marketing.hero.primaryCta}
          </Link>

          <button
            type="button"
            className="
              md:hidden inline-flex items-center justify-center
              size-10 -mr-1 rounded-[6px] text-text
              hover:text-coral-deep transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile top drawer, slides down from under the header. */}
      <div
        id="mobile-nav-drawer"
        className={cn(
          "md:hidden absolute left-0 right-0 top-full w-full overflow-hidden",
          "bg-background border-b-[0.8px] border-warm-border",
          "origin-top transition-transform duration-300 ease-out",
          menuOpen ? "translate-y-0" : "-translate-y-[120%]",
        )}
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-end px-4 py-3 border-b-[0.8px] border-warm-border">
          <button
            type="button"
            className="
              inline-flex items-center justify-center
              size-10 rounded-[6px] text-text
              hover:text-coral-deep transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="flex flex-col" aria-label="Mobile">
          {config.marketing.nav.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="
                py-4 px-6
                font-sans text-[15px] font-medium
                text-text/80 hover:text-coral-deep transition-colors
                border-b-[0.8px] border-warm-border
              "
            >
              {link.label}
            </a>
          ))}
          {mounted && authed ? (
            <>
              <Link
                href="/portal"
                onClick={() => setMenuOpen(false)}
                className="
                  py-4 px-6
                  font-sans text-[15px] font-medium
                  text-subdued hover:text-coral-deep transition-colors
                  border-b-[0.8px] border-warm-border
                "
              >
                <span className="text-text/70">Signed in as </span>
                <span className="text-text">
                  {DEMO_PATIENT.firstName} {DEMO_PATIENT.lastName}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  handleSignOut();
                  setMenuOpen(false);
                }}
                className="py-4 px-6 text-left font-sans text-[15px] font-medium text-subdued hover:text-coral-deep transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            /* SELA-NOTE: Phase 2.5d demo-only link. Remove on production deploy. */
            <Link
              href="/portal"
              onClick={() => setMenuOpen(false)}
              className="
                py-4 px-6
                font-sans text-[15px] font-medium
                text-subdued hover:text-coral-deep transition-colors
              "
            >
              View patient dashboard
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
