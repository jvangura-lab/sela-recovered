/**
 * Sela funnel state. sessionStorage-backed for the booking flow + Skin
 * Society member id. All getters are safe to call during SSR. They return
 * an empty object when window is unavailable.
 */

const BOOK_KEY = "sela.book.state";

const SKIN_SOCIETY_MEMBER_ID_KEY = "sela.skinSociety.memberId";

// SELA-NOTE: Single demo patient persona. The portal /portal page hydrates
// from this, the booking details form pre-fills from this, and the funnel
// header reads the name from here to render "Signed in as Maya Henderson".
// Centralizing here means one source of truth across surfaces.
export const DEMO_PATIENT = {
  firstName: "Maya",
  lastName: "Henderson",
  email: "maya.henderson@example.com",
  phone: "(850) 555-0142",
  dateOfBirth: "1991-04-12",
} as const;

/**
 * Portal auth keys, sessionStorage-backed. The portal pages set/read these
 * directly; constants are exported so the wrapper Header and portal pages
 * share a single source of truth for the key strings.
 */
export const PORTAL_AUTH_KEY = "sela.portal.auth";
export const PORTAL_PENDING_KEY = "sela.portal.pending";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function read<T>(key: string): T {
  if (!isBrowser()) return {} as T;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return {} as T;
    return JSON.parse(raw) as T;
  } catch {
    return {} as T;
  }
}

function write(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // sessionStorage full or unavailable, silently swallow.
  }
}

function remove(key: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Booking
// ─────────────────────────────────────────────────────────────────────────────

export type BookContact = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
};

export type BookState = {
  categoryId?: string;
  serviceId?: string;
  serviceName?: string;
  servicePrice?: string;
  serviceDuration?: number;
  providerId?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  contact?: BookContact;
  cardLast4?: string;
  /** Demo flag, when true, the booking flow applies Skin Society member pricing. */
  isMember?: boolean;
  /**
   * SELA-NOTE: Phase 2.8a — Set true when a service is picked from the
   * `/book/skin/services?included=true` path (the portal "Use it" CTA's
   * destination). Scopes the rest of the funnel to "included monthly
   * treatment" semantics: no price, no deposit, no upsell, no-show-fee
   * cancellation policy. Cleared on every regular service-pick, on sign-out,
   * on category-picker mount, and after a successful booking.
   */
  isIncluded?: boolean;
};

export function getBookState(): BookState {
  return read<BookState>(BOOK_KEY);
}

export function setBookState(patch: Partial<BookState>): void {
  const prev = getBookState();
  const next = { ...prev, ...patch };
  write(BOOK_KEY, next);
  if (
    typeof window !== "undefined" &&
    "isMember" in patch &&
    prev.isMember !== next.isMember
  ) {
    window.dispatchEvent(new CustomEvent("sela:membership-change"));
  }
}

export function clearBookState(): void {
  remove(BOOK_KEY);
}

// ─────────────────────────────────────────────────────────────────────────────
// Skin Society member ID, issued at the end of the join-modal flow and
// surfaced by the welcome-back banner and the confirmation summary card.
// ─────────────────────────────────────────────────────────────────────────────

export function getSkinSocietyMemberId(): string | undefined {
  if (!isBrowser()) return undefined;
  try {
    return (
      window.sessionStorage.getItem(SKIN_SOCIETY_MEMBER_ID_KEY) ?? undefined
    );
  } catch {
    return undefined;
  }
}

export function setSkinSocietyMemberId(id: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(SKIN_SOCIETY_MEMBER_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function clearSkinSocietyMemberId(): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(SKIN_SOCIETY_MEMBER_ID_KEY);
  } catch {
    // ignore
  }
}

/** Random member ID in the format SS-2026-XXX (3-digit suffix, 100–999). */
export function generateSkinSocietyMemberId(): string {
  const n = Math.floor(Math.random() * 900) + 100;
  return `SS-2026-${n}`;
}

/**
 * Persona id used by the sign-in flow only, deliberately 2024-dated to
 * signal "longtime member" in the demo, as opposed to the freshly-minted
 * SS-2026-XXX ids the join modal and the keyboard toggle produce.
 */
export const SIGN_IN_PERSONA_MEMBER_ID = "SS-2024-105";

/**
 * Atomic sign-in transition for the persona. Writes the member id and
 * PORTAL_AUTH_KEY together so the funnel header registers "Signed in as
 * Maya Henderson" across every route after a SignInModal completion.
 */
export function signInAsPersona(): void {
  setSkinSocietyMemberId(SIGN_IN_PERSONA_MEMBER_ID);
  if (isBrowser()) {
    try {
      window.sessionStorage.setItem(PORTAL_AUTH_KEY, "1");
    } catch {
      // ignore
    }
  }
  setBookState({ isMember: true });
}

/**
 * Atomic sign-out. Clears all three auth signals (PORTAL_AUTH_KEY, the
 * pending-magic-link key, the Skin Society member id) and flips
 * bookState.isMember back to false. setBookState fires
 * `sela:membership-change` so every listener (useIsMember, headers,
 * ReturningMemberBanner, MembershipUpsellBar) re-reads in sync.
 *
 * SELA-NOTE: Phase 2.7a — the prior sign-out handlers in wrapper/Header
 * and MarketingHeader only cleared the two PORTAL_* keys, leaving
 * skinSocietyMemberId and BookState.isMember stale. That made the welcome
 * banner persist after sign-out. This helper is the single source of
 * truth for tearing down member state.
 */
export function signOutFully(): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(PORTAL_AUTH_KEY);
    window.sessionStorage.removeItem(PORTAL_PENDING_KEY);
  } catch {
    // ignore
  }
  clearSkinSocietyMemberId();
  // SELA-NOTE: Phase 2.8e — also clear isIncluded; a signed-out user
  // can't have an in-flight included booking. setBookState fires
  // sela:membership-change once for the isMember flip.
  setBookState({ isMember: false, isIncluded: false });
}

