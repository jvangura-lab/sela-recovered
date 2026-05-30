"use client";

import type { Service } from "@/lib/catalog";
import type { MembershipPlan } from "@/lib/config";
import { cn } from "@/lib/utils";

type MemberPriceLabelProps = {
  service: Service;
  isMember: boolean;
  plan: MembershipPlan;
  /**
   * "card": compact stacked layout for the right side of TreatmentCard /
   * ServiceRow (price + member-savings beneath, no "From" prefix).
   * "block": full-width breakdown for the confirmation step.
   */
  layout?: "card" | "block";
};

function formatDollars(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

function suffixOf(priceFromString: string): string {
  const m = priceFromString.match(/\/\w+$/);
  return m ? m[0] : "";
}

function stripFromPrefix(s: string): string {
  return s.replace(/^From\s+/i, "");
}

/**
 * Dual-price renderer for the booking funnel. Computes the member price from
 * service.priceFromCents × (1 - perCategoryDiscount[categoryId]) and renders
 * either:
 *   Guest view → non-member price prominent, member-savings hint beneath
 *   Member view → non-member price struck-through and dimmed, member price
 *                 highlighted with a small "member" badge
 *
 * Both views share width so the row/card rhythm doesn't shift between states.
 */
export function MemberPriceLabel({
  service,
  isMember,
  plan,
  layout = "card",
}: MemberPriceLabelProps) {
  const discount = plan.perCategoryDiscount[service.categoryId];
  const memberCents = Math.round(service.priceFromCents * (1 - discount));
  const savedCents = service.priceFromCents - memberCents;
  const suffix = suffixOf(service.priceFrom);

  const guestPrice = stripFromPrefix(service.priceFrom);
  const memberPrice = `${formatDollars(memberCents)}${suffix}`;
  const savings = formatDollars(savedCents);

  if (layout === "block") {
    return (
      <div className="flex flex-col gap-1">
        {isMember ? (
          <>
            <span className="font-mono text-[18px] leading-none text-text">
              From {memberPrice}
              <span className="ml-2 font-sans text-[11px] uppercase tracking-[0.08em] text-coral-deep">
                member
              </span>
            </span>
            <span className="font-mono text-[12px] leading-none text-subdued line-through">
              From {guestPrice}
            </span>
          </>
        ) : (
          <>
            <span className="font-mono text-[18px] leading-none text-text">
              From {guestPrice}
            </span>
            <span className="font-mono text-[12px] leading-none text-subdued">
              Members: From {memberPrice} <span className="text-coral-deep">(save {savings})</span>
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {isMember ? (
        <>
          <span className="font-mono text-[16px] leading-none text-coral-deep">
            {memberPrice}
            <span
              className={cn(
                "ml-1.5 font-sans text-[9px] uppercase tracking-[0.1em]",
                "text-coral-deep/80",
              )}
            >
              member
            </span>
          </span>
          <span className="font-mono text-[11px] leading-none text-subdued line-through">
            {guestPrice}
          </span>
        </>
      ) : (
        <>
          <span className="font-mono text-[16px] leading-none text-text">
            {guestPrice}
          </span>
          <span className="font-mono text-[10px] leading-tight text-subdued text-right max-w-[12rem]">
            Members: {memberPrice}{" "}
            <span className="text-coral-deep">(save {savings})</span>
          </span>
        </>
      )}
    </div>
  );
}
