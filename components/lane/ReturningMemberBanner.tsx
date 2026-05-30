"use client";

import { useEffect, useState } from "react";
import { membershipPlan } from "@/lib/config";
import { useIsMember } from "@/lib/hooks/useIsMember";
import { getSkinSocietyMemberId } from "@/lib/state";

/**
 * Low-emphasis welcome-back strip, appears above lane content whenever the
 * user is in member view AND has a persisted memberId (set by the join modal,
 * the sign-in modal, or the synthetic-id branch of useDemoMember). Distinct
 * from TopRightAffordance's DEMO badge:
 *
 *   - The DEMO badge speaks to the demo-er ("DEMO: MEMBER VIEW", top-right).
 *   - ReturningMemberBanner speaks to the prospect ("Welcome back, member …",
 *     a narrow strip across the top of the lane).
 *
 * Refreshes its id snapshot whenever sela:membership-change fires so the
 * keyboard toggle (Shift+M) and the join-modal completion both keep the
 * banner in step with the underlying state.
 */
export function ReturningMemberBanner() {
  const isMember = useIsMember();
  const [memberId, setMemberId] = useState<string | undefined>(undefined);

  useEffect(() => {
    setMemberId(getSkinSocietyMemberId());
    function onChange() {
      setMemberId(getSkinSocietyMemberId());
    }
    window.addEventListener("sela:membership-change", onChange);
    return () => window.removeEventListener("sela:membership-change", onChange);
  }, []);

  if (!isMember || !memberId) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-skin-society-welcome-back
      className="
        border-b border-warm-border
        bg-[color:color-mix(in_srgb,var(--color-primary)_6%,var(--color-background))]
      "
    >
      <div className="mx-auto flex max-w-[1120px] items-center gap-2 px-5 py-2 md:px-8">
        <span aria-hidden className="size-1.5 rounded-full bg-coral-deep" />
        <p className="font-sans text-[12.5px] leading-snug text-text/85">
          <span className="font-medium text-text">
            Welcome back, {membershipPlan.name} member
          </span>
          <span className="mx-1.5 text-subdued">·</span>
          <span className="font-mono text-[11.5px] tracking-[0.04em] text-text">
            {memberId}
          </span>
          <span className="mx-1.5 text-subdued">·</span>
          <span className="text-subdued">Member pricing applied</span>
        </p>
      </div>
    </div>
  );
}
