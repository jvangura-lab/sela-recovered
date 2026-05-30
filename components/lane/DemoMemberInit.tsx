"use client";

import { Suspense } from "react";
import { useDemoMember } from "@/lib/hooks/useDemoMember";

function DemoMemberInner() {
  useDemoMember();
  return null;
}

/**
 * Mount-only side-effect: reads ?demo=member from the URL and flips the
 * booking state into member view. Suspense-wrapped so server components
 * (e.g. the home page) can include it without becoming client themselves.
 */
export function DemoMemberInit() {
  return (
    <Suspense fallback={null}>
      <DemoMemberInner />
    </Suspense>
  );
}
