"use client";

import { useEffect, useState } from "react";
import { getBookState } from "@/lib/state";

/**
 * Subscribe to bookState.isMember from sessionStorage. Reads once at
 * mount, then re-reads whenever setBookState writes a change to the
 * isMember field (via the "sela:membership-change" CustomEvent).
 *
 * SSR-safe, returns false during the initial render, hydrates with the
 * actual value after mount.
 */
export function useIsMember(): boolean {
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    setIsMember(!!getBookState().isMember);
    function onChange() {
      setIsMember(!!getBookState().isMember);
    }
    window.addEventListener("sela:membership-change", onChange);
    return () => window.removeEventListener("sela:membership-change", onChange);
  }, []);

  return isMember;
}
