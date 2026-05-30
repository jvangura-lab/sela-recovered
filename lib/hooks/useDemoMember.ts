"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  generateSkinSocietyMemberId,
  getBookState,
  getSkinSocietyMemberId,
  setBookState,
  setSkinSocietyMemberId,
} from "@/lib/state";

/**
 * Demo flag, if ?demo=member is in the URL, flip the booking flow into
 * member view on mount and seed a synthetic Skin Society member ID so the
 * welcome-back banner has something to render. Idempotent on both fronts:
 * skips the writes when the state already matches so we don't emit redundant
 * change events.
 *
 * Must be called from a component nested inside a Suspense boundary, Next
 * 16's useSearchParams requires it for prerender. The DemoMemberInit
 * wrapper handles that for the common case.
 */
export function useDemoMember(): void {
  const sp = useSearchParams();
  useEffect(() => {
    if (sp?.get("demo") !== "member") return;
    const already = !!getBookState().isMember;
    if (!already) setBookState({ isMember: true });
    if (!getSkinSocietyMemberId()) {
      setSkinSocietyMemberId(generateSkinSocietyMemberId());
      // Notify listeners (banner, etc.), setBookState fires its own
      // event when isMember flips, but seeding the id when we're already a
      // member needs an explicit nudge.
      if (already && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("sela:membership-change"));
      }
    }
  }, [sp]);
}
