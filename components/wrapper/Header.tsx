"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Wordmark } from "@/components/ui/Wordmark";
import { DEMO_PATIENT, PORTAL_AUTH_KEY, signOutFully } from "@/lib/state";

type HeaderProps = {
  showBack?: boolean;
};

// SELA-NOTE: Phase 2.5 follow-up — the header now reflects signed-in state
// app-wide, not just on /portal routes. "Signed in as Maya Henderson" replaces
// the "Already a patient? Sign in →" link whenever PORTAL_AUTH_KEY is set
// (the magic-link flow, or the /portal demo bypass which seeds it on mount).
// The Skin Society member-id flow (SignInModal triggered from the homepage)
// piggybacks on the same key in Phase 2.5 so everything reads as Maya.

export function Header({ showBack }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const NO_BACK_ROUTES = [
    "/",
    "/book/confirmation",
    "/portal",
    "/portal/sent",
  ];
  const renderBack = showBack ?? !NO_BACK_ROUTES.includes(pathname);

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
    // Re-read when membership state flips (Shift+M toggle, SignInModal, etc).
    window.addEventListener("sela:membership-change", syncAuthed);
    return () =>
      window.removeEventListener("sela:membership-change", syncAuthed);
  }, []);

  function handleSignOut() {
    // SELA-NOTE: Phase 2.7a — signOutFully clears all three auth signals
    // (PORTAL_AUTH_KEY, skinSocietyMemberId, BookState.isMember) and fires
    // sela:membership-change. The syncAuthed listener flips us back to
    // unauthed; the bar/banner state follows from the dispatch.
    signOutFully();
    router.push("/");
  }

  // SELA-NOTE: Phase 2.5 follow-up — was navigating to the external
  // marketing site (config.practice.marketingUrl), which doesn't exist in
  // the demo and returned a DNS error. Routes to the in-app home now.
  function handleClose() {
    const confirmed = window.confirm(
      "Leave booking? Your progress on this screen will not be saved.",
    );
    if (confirmed) {
      router.push("/");
    }
  }

  return (
    <header
      className="
        sticky top-0 z-30 w-full
        h-14 md:h-16
        flex items-center justify-between
        px-4 md:px-8
        bg-background border-b-[0.8px] border-warm-border
      "
    >
      <div className="w-10 flex items-center justify-start">
        {renderBack ? (
          <button
            type="button"
            aria-label="Back"
            onClick={() => router.back()}
            className="
              -ml-2 p-2 rounded-full
              text-text/80 hover:text-text hover:bg-text/5
              transition-colors
            "
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        ) : null}
      </div>

      <Wordmark />

      <div className="flex items-center justify-end gap-3 md:gap-4">
        {mounted && authed ? (
          <>
            <a
              href="/portal"
              className="
                hidden sm:inline-block
                text-caption md:text-small text-subdued
                hover:text-text transition-colors
                whitespace-nowrap
              "
            >
              <span className="text-text/70">Signed in as </span>
              <span className="text-text">
                {DEMO_PATIENT.firstName} {DEMO_PATIENT.lastName}
              </span>
            </a>
            <span
              aria-hidden
              className="h-4 w-px bg-subdued/30 hidden sm:inline-block"
            />
            <button
              type="button"
              onClick={handleSignOut}
              className="
                text-caption md:text-small text-subdued
                hover:text-text transition-colors
                whitespace-nowrap
              "
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            {/* SELA-NOTE: Phase 2.5d — demo-only header link. Remove on
                production deploy along with the portal bypass in
                app/(funnel)/portal/page.tsx. */}
            <a
              href="/portal"
              className="
                hidden sm:inline-block
                text-caption md:text-small text-subdued
                hover:text-text transition-colors
                whitespace-nowrap
              "
            >
              View patient dashboard
            </a>
            <a
              href="/portal/sign-in"
              className="
                text-caption md:text-small text-subdued
                hover:text-text transition-colors
                whitespace-nowrap
              "
            >
              <span className="hidden md:inline">Already a patient? </span>
              <span>Sign in</span>
              <span aria-hidden> &rarr;</span>
            </a>
          </>
        )}
        <span
          aria-hidden
          className="h-4 w-px bg-subdued/30 hidden sm:inline-block"
        />
        <button
          type="button"
          aria-label="Close"
          onClick={handleClose}
          className="
            -mr-2 p-2 rounded-full
            text-text/80 hover:text-text hover:bg-text/5
            transition-colors
          "
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
