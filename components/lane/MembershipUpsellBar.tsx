"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { membershipPlan } from "@/lib/config";
import { getServiceById } from "@/lib/catalog";
import { getBookState } from "@/lib/state";
import { useIsMember } from "@/lib/hooks/useIsMember";
import { MembershipJoinModal } from "@/components/lane/MembershipJoinModal";

const DISMISSED_KEY = "sela.skinSociety.upsellDismissed";

/**
 * Sticky bottom upsell bar. Appears once a service is in book state and the
 * visitor is browsing as a guest. Hides itself for members, for laser
 * services (no member discount surfaces in copy), and once dismissed.
 *
 * SELA-NOTE: Phase 2.7c — the snapshot effect now depends on usePathname()
 * so the bar re-reads book state on every booking-flow navigation. The
 * funnel layout mounts the bar once and persists across child route
 * changes; without the pathname dependency, a user who picked a service AT
 * /book/[cat]/services (rather than from a home-page TreatmentCard) never
 * saw the bar update because the initial mount snapshot held empty
 * serviceId. Dismissal state stays sticky across navigations by reading
 * sessionStorage in the useState lazy initializer (one-shot, not
 * pathname-reactive).
 */
export function MembershipUpsellBar() {
  const isMember = useIsMember();
  const pathname = usePathname();
  const [snapshot, setSnapshot] = useState<{
    serviceId?: string;
    categoryId?: string;
  } | null>(null);
  // SSR-safe default: bar is hidden until the client confirms not-dismissed.
  // Prevents a flash of the bar on initial paint AND prevents a hydration
  // mismatch (server-side has no sessionStorage to consult).
  const [dismissed, setDismissed] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);

  // One-shot: read the dismissed flag once on mount.
  useEffect(() => {
    try {
      setDismissed(
        window.sessionStorage.getItem(DISMISSED_KEY) === "true",
      );
    } catch {
      setDismissed(false);
    }
  }, []);

  // Re-read book state on every booking-flow navigation. The funnel layout
  // mounts this bar once and the bar persists across child routes, so we
  // need an explicit dependency that fires on each transition.
  useEffect(() => {
    const s = getBookState();
    setSnapshot({ serviceId: s.serviceId, categoryId: s.categoryId });
  }, [pathname]);

  function dismiss() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // ignore
    }
  }

  if (isMember || dismissed || !snapshot?.serviceId || !snapshot?.categoryId) {
    return null;
  }

  const service = getServiceById(snapshot.categoryId, snapshot.serviceId);
  if (!service) return null;

  // SELA-NOTE: Phase 2.6c — laser bookings hide the upsell entirely. The
  // membership benefit pitch is centered on injectables (15%) and skin (20%);
  // laser is not part of the value prop even though perCategoryDiscount.laser
  // still carries 0.1 for any other surface that wants to compute it.
  if (service.categoryId === "laser") return null;

  // SELA-NOTE: Phase 2.6c — savings shown as a percentage tied to the
  // service category, not a calculated dollar amount. The literal "$1.80"
  // calculations read as fake-precise math; percentages match how the
  // membership tier is actually communicated.
  const discount = membershipPlan.perCategoryDiscount[service.categoryId];
  const savingsPct = Math.round(discount * 100);

  return (
    <div
      role="region"
      aria-label="Skin Society membership upsell"
      className="
        fixed inset-x-0 bottom-0 z-30 border-t border-warm-border
        bg-[color:color-mix(in_srgb,var(--color-primary)_8%,var(--color-background))]
        shadow-[0_-4px_16px_rgba(31,36,34,0.06)]
      "
    >
      <div className="mx-auto flex max-w-[1120px] items-center gap-4 px-5 py-3 md:px-8 md:py-4">
        <div className="flex-1 min-w-0">
          <p className="font-display text-[14px] md:text-[15px] font-medium text-text leading-snug">
            Join Skin Society ·{" "}
            <span className="text-coral-deep">save {savingsPct}% on this booking</span>
          </p>
          <p className="mt-0.5 font-mono text-[11px] tracking-[0.02em] text-subdued">
            {membershipPlan.monthlyPriceDisplay} · cancel anytime
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            data-skin-society-join
            className="
              motion-tactile inline-flex h-10 items-center justify-center
              rounded-[6px] bg-primary px-4 font-sans text-[13px] font-semibold
              text-white transition-colors duration-200
              hover:bg-coral-deep focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-primary/40
              focus-visible:ring-offset-2 focus-visible:ring-offset-background
            "
          >
            Join now
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss membership offer"
            className="
              inline-flex h-9 w-9 items-center justify-center
              rounded-full text-subdued hover:bg-warm-border/60 hover:text-text
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30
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
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>
      </div>
      <MembershipJoinModal open={panelOpen} onClose={() => setPanelOpen(false)} />
    </div>
  );
}
