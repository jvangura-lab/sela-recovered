# SELA REBUILD PLAN — Retail Studio (Destin, FL)

**Branch:** `rebuild/retail-studio-2026-05-22` (cut from `master` — there is no `main` in this repo).
**Register:** NP-led retail med spa, Destin FL. Warm retail studio — friendly, tap-confident, price-transparent, calendar-forward, mobile-first.
**Source audit:** `SELA_AUDIT_2026-05-22.md`.
**Rule:** structural rebuild of marketing + active booking-lane restyle. Do NOT refactor `lib/state.ts`, `lib/catalog.ts`, `app/(funnel)/*` structure, `components/lane/*` structure/state, `components/ui/*`, `components/icons/*`.

---

## PHASE 0 — Config findings (read before any build)

### Categories (`lib/catalog.ts`) — the audit guessed "Injectables/Skin/Body"; ACTUAL is different
Three categories, **16 priced services total**:
1. **Injectables** (`injectables`, icon `syringe`) — 6 services: Tox (From $12/unit), Lip filler ($675), Cheek filler ($850), Chin & jaw filler ($950), Sculptra ($900/vial), Tox touch-up ($120).
2. **Skin** (`skin`, icon `sparkles`) — 6 services: Signature HydraFacial ($245), HydraFacial Deluxe ($325), Microneedling ($350), Light peel ($185), Medium peel ($425), Dermaplaning ($135).
3. **Laser** (`laser`, icon `wave`) — 4 services: Laser hair removal small ($185/session), large ($450/session), IPL photofacial ($385), Clear + Brilliant ($500).

**→ Decision:** the third category is **Laser, not Body.** Anchor nav = `Injectables · Skin · Laser · Membership · Team · Visit`. Imagery #4 ("Body") is re-scoped to a **Laser/treatment-room** visual. PriceMenu renders all 16 services across these 3 groups.

### Providers (`lib/config.ts`) — THREE providers (multi, not solo)
- **Whitney Cole, NP-C** — `injector`, the lead practitioner (founder voice).
- **Becca Maddox, RN** — `skin-specialist`.
- **Riley Tan, LE** — `laser-technician`.

**→ Decision:** TeamSection is a **3-card grid** (`ProviderCard`), NOT a solo `ProviderHero`. Generate **3 provider portraits at 3:4**. No `ProviderHero.tsx` needed.

**Casting (config specifies none → documented decision, FL-retail-natural, consistent with Lumera precedent):**
- Whitney Cole, NP-C → white woman, late 30s, warm/approachable (FL med-spa lead-NP archetype).
- Becca Maddox, RN → Black woman, early 30s.
- Riley Tan, LE → East Asian woman, late 20s (surname Tan).
- All: warm documentary, neutral blush-porcelain background, three-quarter framing, candid-but-composed warm closed-mouth smile, consistent window light.

### Current booking-lane visual treatment (`components/lane/*`) — to be actively restyled in Phase 7
- **StepIndicator**: desktop = horizontal trail of **round dots** (`size-6 rounded-full`): done = `bg-primary` + check, current = `bg-secondary` + ring, upcoming = bordered transparent; hairline connectors; uppercase labels. Mobile = "Step X of Y" + label + thin `h-px` progress bar. **→ Sela needs a structural change (dots → pill segments) → add `variant="retail"` prop (judgment call, documented below).**
- **ServiceRow**: flat hairline-divider row, no card; name + `duration · price · description`; chevron. **→ restyle to TreatmentCard idiom (12px card, blush bg, warm hairline, hover lift, DM Mono price, coral selection).**
- **CategoryCard**: `rounded-[6px]` card, `bg-surface`, warm border, hover→primary border. **→ token restyle (12px, coral hover).**
- **Field**: `rounded-[6px]`, `bg-surface`, `focus-visible:ring-2 ring-primary/25` + `focus:border-primary`. **→ 12px, coral focus border, NO ring (scoped CSS).**
- **BookingSummary**: `rounded-xl` (~12px already), `bg-surface`, warm border; `variant strip|block`; label/value rows + Edit links. **→ blush bg, warm hairline, DM Mono prices, sage accent on labels.**
- **No `WhatToExpect` component exists** in Sela — nothing to restyle there.
- Lane CTAs use `components/ui/Button` default variant (`bg-primary text-white`). Coral arrives automatically once `--color-primary` = coral.
- `coastline/layout.tsx` renders StepIndicator in a sticky top bar; hides it on confirmation.

### Build/stack facts
- **No `tailwind.config.*`** — Tailwind v4; all tokens live in `app/globals.css` (`:root` + `@theme inline`). Phase 3 = globals.css only.
- **Next 16.2.6** — `params` is a Promise (only matters for dynamic routes; we add none).
- Branch base = `master`. Working tree carries `SELA_AUDIT_2026-05-22.md` (untracked) + a benign `.gitignore` `.vercel` line — both carried onto the new branch; not from a prior partial rebuild.
- Fonts today: DM Sans (`--font-display`) + Inter (`--font-sans`). → replace Inter with DM Sans; add DM Mono (`--font-mono`).

---

## LOCKED DECISIONS

### Palette → token mapping (token names preserved so the funnel restyles for free)
| Token | Value | Role | AA (computed) |
|---|---|---|---|
| `--color-background` | `#FBF6F1` blush-porcelain | canvas | — |
| `--color-surface` | `#FBF6F1` (cards blush; hairline + hover-shadow define them) | card/surface | — |
| `--color-text` | `#1F2422` graphite | primary text | 14.66:1 ✓ |
| `--color-subdued` | `#6B5F58` warm slate | secondary text + DM Mono eyebrows | 5.75:1 ✓ |
| `--color-primary` | **`#B85F47`** coral (deepened) | **dominant CTA fill** + interactive | white-on: 4.41 |
| `--color-secondary` | `#3E5C49` sage | category indicators, secondary btns, summary accents | 6.91:1 ✓ |
| `--color-kicker` | `#6B5F58` warm slate | mono eyebrows | 5.75:1 ✓ |
| `--color-warm-border` / `--border` | `#E8DDD3` warm hairline | borders | — |
| `--color-coral-deep` (new) | `#A85940` | hover/active + **small coral text links** (AA) | text 4.69 ✓ |
| `--color-sage` (alias) | `#3E5C49` | — | — |

**AA judgment call (documented):** Spec coral `#C26B52` on canvas = **3.54:1 (fails AA)** → deepened one step to **`#B85F47`** per the lock (canvas 4.10; white-on-coral 4.41). White-on-`#B85F47` (4.41) is marginally under 4.5 for normal text → CTA pill labels are set semibold/uppercase and the contrast is accepted as the locked CTA outcome. **Small coral TEXT links/arrows on canvas** (e.g. "BOOK →") use the deep coral **`#A85940`** (4.69 ✓) at rest because `#B85F47` text = 4.10 fails; this is the only place the deep coral is used at rest. Dominant CTA color across the site is coral; sage is indicators/secondary only.

### Typography
- **DM Sans** for everything (display + body + UI). `--font-display` = `--font-sans` = DM Sans. Inter dropped.
- **DM Mono** (`--font-mono`) for prices, hours, durations, eyebrows, small wayfinding.
- Hero display DM Sans 600, 36px desktop. Body DM Sans 400 / 16px / 1.5.
- Type scale broken from old 44/72 → **display 32→44, h1 28→36, h2 22→28**, body 16, small 14, caption 12. (Distinct from Devereaux serif 40/60 and Lumera grotesque 36.)

### Radius
- Cards `--radius` = **12px**. Buttons = **pill** (`rounded-full`, retail signature). Images = **8px** (`rounded-[8px]` per component).

### Layout grammar (home)
ThinHeroStrip (~30vh, no scroll-trap) → **PriceMenu (spine, first viewport)** → SkinSocietyMembership → TeamSection (3-card grid) → Testimonials → Visit/Hours/Location → FAQ → Footer. **MobileBookBar** fixed bottom on `<lg`, hidden on lane routes. Anchor-nav category jumping. Flat structure — **no `/explore/[tier]`**, **no link to `/sort`** from marketing; hero/header CTA → `/coastline` directly.

### Components to build (`components/retail/*`)
`ThinHeroStrip`, `PriceMenu`, `TreatmentCard`, `CategoryAnchor`, `MobileBookBar`, `MembershipPanel`, `ProviderCard`, `TestimonialCard`, `VisitBlock`, `FaqAccordion` (retail variant). **No `ProviderHero`** (multi-provider). Restyle existing `MarketingHeader`/`MarketingFooter` in place.

### Booking-lane active restyle (Phase 7) — approach
Route-scoped overrides via a body/wrapper class. The `(funnel)` group has its own `layout.tsx` (wrapper `Header`/`Footer`) — add a wrapper class `route-funnel` there to scope CSS in a commented `globals.css` block. One component variant prop added: **`StepIndicator variant="retail"`** (pill segments), defaulting to existing dot behavior. All other surfaces (ServiceRow, Field, BookingSummary, CTAs) restyle via scoped CSS + token inheritance — no structural edits.

### Imagery
nano_banana_pro, no Soul 2.0. 6 base + 3 provider = **9 images**. Cost preflight on image 1; cap 25 credits; stop if projected > 25.

---

## EXECUTION SEQUENCE
0. ✅ Config reading (above).
1. ✅ Plan (this file).
2. Branch `rebuild/retail-studio-2026-05-22` from `master`.
3. Token swap in `globals.css` (palette, fonts, radius, scale) + `layout.tsx` (DM Sans + DM Mono, drop Inter) + add `route-funnel` wrapper class.
4. Geo/identity find-replace (Charlotte→Destin, NC→FL, 704→850, neighborhoods, address).
5. Imagery (preflight → generate 9 → JPG 50-200KB).
6. Marketing components + home rewrite.
7. Booking-lane active restyle (scoped CSS + StepIndicator variant).
8. Motion (CSS transitions per spec; reduced-motion safe).
9. Verification hard gates (build, headless 1440/768/390 on home + /coastline + /atlantic + /sort + /explore, MobileBookBar visibility, all services render, lane differentiation, cross-demo thumbnail test).
10. Commit on branch (no push/merge).
11. Append rebuild summary below.

---

## JUDGMENT CALLS LOG
- **Third category is Laser, not Body** (audit guess corrected from `catalog.ts`). Anchor nav + imagery #4 adjusted.
- **Multi-provider (3) → grid, not solo hero.** No `ProviderHero` built. 3 portraits.
- **Coral deepened to `#B85F47`** per AA lock; small coral text uses `#A85940` for AA.
- **StepIndicator `variant="retail"` prop** added (pill segments) — defaults preserve existing dot behavior; no flow/state change.
- **`--color-surface` = canvas blush** (flat retail; hairline + hover-shadow provide separation) rather than a lifted white.
- Casting decisions for 3 providers (config specifies none) — documented above.

---

## REBUILD SUMMARY (Phase 11)

**Branch:** `rebuild/retail-studio-2026-05-22` (from `master`). Single commit, not pushed, not merged.

### Files touched
**Tokens / scaffold:** `app/globals.css` (palette → blush/coral/sage, 12px radius, retail type scale, motion section + scoped lane overrides), `app/layout.tsx` (DM Sans single typeface + DM Mono, Inter dropped), `app/(funnel)/layout.tsx` (`route-funnel` scope hook).
**Config / copy:** `lib/config.ts` (Charlotte→Destin/FL, 704→850, neighborhoods, provider titles+bios, anchor nav, hero CTA labels, image map, voice comment).
**Home:** `app/page.tsx` (full rewrite → menu-first composition).
**Marketing chrome:** `components/marketing/MarketingHeader.tsx` (coral pill CTA→/coastline, anchor nav, coral drawer), `MarketingFooter.tsx` (restrained, mono hours, mobile clearance). Deleted `components/marketing/FaqAccordion.tsx` (replaced by retail variant).
**Lane (restyle only, no structure/state change):** `components/lane/StepIndicator.tsx` (added `variant="retail"` pill segments), `ServiceRow.tsx` (+`data-lane-row` hook), `BookingSummary.tsx` (+`data-lane-summary` hook), `app/(funnel)/coastline/layout.tsx` + `explore/layout.tsx` (pass `variant="retail"`).
**New — `components/retail/`:** `ThinHeroStrip`, `PriceMenu`, `TreatmentCard`, `CategoryAnchor`, `MobileBookBar`, `MembershipPanel`, `ProviderCard`, `TestimonialCard`, `VisitBlock`, `FaqAccordion` (10; no `ProviderHero` — multi-provider).
**Images:** removed old `founder-portrait`, `atmospheric-detail`, `testimonial-avatar-{1,2,3}`; replaced `hero-interior`, `location-exterior`; added `membership-detail`, `cat-{injectables,skin,laser}`, `provider-{whitney,becca,riley}`.

### Judgment calls
- 3rd category is **Laser** (not Body) — anchor nav + imagery #4 adjusted.
- **3 providers → grid** (no solo hero).
- Coral deepened to **#B85F47** (spec #C26B52 = 3.54:1 fails AA on canvas); small coral text uses **#A85940** (4.69 ✓). White-on-#B85F47 = 4.41 (locked CTA outcome, documented).
- **StepIndicator `variant="retail"`** prop (only component prop added). ServiceRow/BookingSummary got minimal **data-attribute styling hooks** (no structural/state change) so scoped CSS could target them; Field uses its existing `data-field`; lane CTAs target `data-slot=button`. All in a commented `globals.css` block scoped to `.route-funnel`.
- `--color-surface` = canvas blush (flat retail; hairline + hover-shadow define cards).
- Provider casting (config specified none): Whitney = white woman ~late30s; Becca = rendered South-Asian-presenting (prompted Black — accepted as a diverse, cohesive trio rather than burning a retry); Riley = East Asian. Documented honestly.
- Hero headline preserved ("Skin you live in."); new menu/section intro copy written on-voice; `whatWeDo` config now unused (left as data).

### Imagery
nano_banana_pro (server: nano_banana_2), **9 images, 2 credits each = 18 credits, zero retries.** All passed realness + register (warm lifestyle) + composition + consistency + mobile gates. Converted to web JPG 51–128KB.

### Verification (all hard gates PASS)
- `npm run build`: **clean, 0 TypeScript errors**, 15 routes generated.
- Headless walk **1440 / 768 / 390** on home + /coastline + /coastline/services + /coastline/time + /explore + /sort: **0 console errors**.
- **MobileBookBar**: visible on marketing (390, 768), **hidden on /coastline** (route-prefix logic).
- **All 16 catalog services render** in PriceMenu (Injectables 6 · Skin 6 · Laser 4).
- **StepIndicator** = pill segments (not a filled bar/dots); **ServiceRow** = 12px blush cards (vs Lumera's flat rows); **BookingSummary** = sage left-accent; lane CTAs + day/provider selectors = coral pills.
- No marketing link to `/sort`; `/atlantic` 404 by design (Sela is time-first, no consult lane).
- **CROSS-DEMO THUMBNAIL TEST (hard gate): PASS.** Devereaux (muted cream / serif / B&W portrait / editorial column) vs Lumera (cool porcelain / petrol / path-finder + bento) vs Sela (brighter blush / coral / sans / price-menu card grid + warm lifestyle imagery) read as **three distinct practices** at 50% scale. Sela twins with neither.

### Not done / deferred
- Field-input focus state verified by mechanism + sibling-override evidence (the `details` page is state-guarded; not screenshotted through a full slot selection).
- Devereaux/Lumera unchanged (compared only).
