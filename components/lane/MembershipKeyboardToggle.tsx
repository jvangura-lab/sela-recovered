"use client";

import { useEffect } from "react";
import {
  clearSkinSocietyMemberId,
  generateSkinSocietyMemberId,
  getBookState,
  setBookState,
  setSkinSocietyMemberId,
} from "@/lib/state";

/**
 * Hidden sales-call toggle: Shift+M flips bookState.isMember. Used
 * during demos to show the same booking flow side-by-side as guest and
 * member without touching the URL. Ignores the keystroke when the user
 * is typing into an input/textarea/contenteditable element.
 *
 * Side-effects mirroring the full join flow:
 *   - toggling to member generates a fresh Skin Society member ID so the
 *     welcome-back banner has something to render.
 *   - toggling to guest clears the member ID so the badge and banner both
 *     disappear and dual pricing returns.
 */
export function MembershipKeyboardToggle() {
  useEffect(() => {
    function isEditable(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable) return true;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    }

    function onKey(e: KeyboardEvent) {
      if (e.key !== "M" && e.key !== "m") return;
      if (!e.shiftKey) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditable(e.target)) return;
      e.preventDefault();
      const current = !!getBookState().isMember;
      const next = !current;
      if (next) {
        setSkinSocietyMemberId(generateSkinSocietyMemberId());
      } else {
        clearSkinSocietyMemberId();
      }
      setBookState({ isMember: next });
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
