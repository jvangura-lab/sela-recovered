"use client";

import { useState } from "react";
import { signInAsPersona } from "@/lib/state";
import { MembershipJoinModal } from "@/components/lane/MembershipJoinModal";
import { SignInModal } from "@/components/lane/SignInModal";
import { MembershipToastHost } from "@/components/lane/MembershipToastHost";

const SIGN_IN_PERSONA_FIRST_NAME = "Maya";

type MembershipPanelCtasProps = {
  /** Primary CTA label, sourced from the practice config so copy stays variant-driven. */
  joinLabel: string;
};

/**
 * Homepage Skin Society CTA cluster, replaces the prior `<Link
 * href="/book">` join button (which incorrectly dropped users into
 * the booking funnel instead of the membership flow) with two in-place
 * modal triggers:
 *
 *   - "Join Skin Society →" opens MembershipJoinModal (same 5-step flow
 *     used by MembershipUpsellBar and the confirmation page).
 *   - "Already a member? Sign in" opens SignInModal (same 2-step flow
 *     used by TopRightAffordance on the lane).
 *
 * Sign-in completion is wired locally rather than via TopRightAffordance
 * because the homepage doesn't sit under the (funnel) layout, same
 * pattern as TopRightAffordance.handleSignedIn, lifted up so the persona
 * contract stays at the call site.
 *
 * MembershipToastHost is mounted here so the welcome toast actually
 * renders on the homepage, the (funnel) layout that hosts the host on
 * the lane pages doesn't wrap the marketing route.
 */
export function MembershipPanelCtas({ joinLabel }: MembershipPanelCtasProps) {
  const [joinOpen, setJoinOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);

  function handleSignedIn() {
    signInAsPersona();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sela:toast", {
          detail: {
            message: `Welcome back, ${SIGN_IN_PERSONA_FIRST_NAME}, member pricing applied`,
          },
        }),
      );
    }
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setJoinOpen(true)}
          data-skin-society-join-cta
          className="
            motion-tactile group/cta inline-flex h-12 items-center justify-center gap-2
            rounded-full bg-primary px-7
            font-sans text-[14px] font-semibold text-white
            transition-[transform,background-color,box-shadow] duration-200 ease-out
            hover:bg-coral-deep hover:scale-[1.02] hover:shadow-[0_6px_18px_rgba(31,36,34,0.12)]
            active:scale-[0.96]
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          {joinLabel}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="motion-arrow transition-transform duration-200 ease-out group-hover/cta:translate-x-1"
            aria-hidden
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setSignInOpen(true)}
          data-skin-society-signin-cta
          className="
            motion-tactile inline-flex h-12 items-center justify-center
            rounded-full border border-text/25 bg-transparent px-7
            font-sans text-[14px] font-semibold text-text/80
            transition-colors duration-200 ease-out
            hover:border-text/45 hover:bg-text/5 hover:text-text
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
            focus-visible:ring-offset-2 focus-visible:ring-offset-background
          "
        >
          Already a member? Sign in
        </button>
      </div>

      <MembershipJoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignedIn={handleSignedIn}
      />
      <MembershipToastHost />
    </>
  );
}
