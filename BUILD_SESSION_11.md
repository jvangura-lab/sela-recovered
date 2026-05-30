# Build Session 11 — Sela Aesthetic Studio (Variant 1)

Date: 2026-05-17
Scope: scaffold the first variant of the Lumera booking funnel — Sela Aesthetic
Studio, a high-volume retail-modern med spa in Charlotte NC. Copied from the
Lumera codebase (post-Session-13), re-skinned, re-typed, re-voiced, with the
Atlantic surgical lane removed and three intentional retail deviations from
Jonas's editorial register.

Sela's session 1 — the 15th cumulative session in the project.

---

## What shipped

All ten phases completed in one session.

| Phase | Outcome |
|-------|---------|
| 1 — Copy | Fresh copy of current Lumera → `sela/`, new git repo, `npm install`, first commit. A stale May-15 `sela/` (pre-Session-12) was discarded — it had no unique work. |
| 2 — Brand config + tokens | `lib/config.ts` rewritten for Sela; `globals.css` `:root` swapped to sage/coral/cream. |
| 3 — Typography | Playfair Display → DM Sans (weights 400–700); display tracking tightened to `-0.02em`. |
| 4 — Retail deviations | 2px → 6px radius; nav GALLERY→MEMBERSHIPS; testimonial avatar circles. |
| 5 — Hide Atlantic | `app/(funnel)/atlantic/` deleted; sort reduced to 2 cards; all cross-route links to Atlantic removed; portal de-consultation'd. |
| 6 — Service catalog | `lib/catalog.ts` rebuilt — Injectables / Skin / Laser only; 16 services; 6 explore interests; 15 retail content tiles. |
| 7 — Marketing site | Full copy + structure rewrite; new Skin Society section; founder section re-voiced for Whitney; footer columns Visit/Explore/Connect. |
| 8 — Funnel voice | Every funnel screen re-voiced clinical-warm → modern-direct. |
| 9 — Imagery | 7 images generated via Higgsfield, wired into the marketing page. |
| 10 — Verify | `tsc` clean, `next build` clean (15 routes), grep test clean, 12 desktop screenshots. |

`npx tsc --noEmit` — clean. `npm run build` — clean, 15 routes (was 25 with
Atlantic). Grep test for `Lumera / Anya Rivera / Tampa / Bayshore /
Cormorant|Playfair / Considered work / navy` — **zero hits**.

---

## Time vs. target

The 90-minute scaffolding + architectural target was met for the code work;
imagery added roughly another 35–40 minutes including two regeneration rounds.
The single most expensive phase was Phase 7 (marketing copy + the new Skin
Society section + the page.tsx rewrite for 2-column layout and avatar
testimonials) — the page component carries enough hardcoded structure that it
was a near-total rewrite rather than a config swap.

---

## Variant-readiness pass — did Session 10's scaffolding hold up?

**Mostly yes.** The architecture decisions from Session 10 — `lib/config.ts` as
the single source of truth, the `<Wordmark>` component, config-driven nav /
hero / what-we-do / founder / trust signals / FAQ / location — all held. Where
those patterns existed, the variant swap was genuinely a data edit.

**Where Lumera-specific code still leaked through** — eight spots the
scaffolding guide did not anticipate:

1. **`practice.surgeon` was non-nullable.** Sela is NP-led with no surgeon. The
   `Surgeon` type and every consumer assumed one exists. Required making it
   `Surgeon | null` and adding a `leadPractitioner` field.
2. **`portal/page.tsx` hardcoded provider-role lookups** keyed on `surgeon` /
   `injector` / `specialist`. Sela's roles are `injector` / `skin-specialist` /
   `laser-technician`. Required rewriting the lookup and extending the role
   union.
3. **`MarketingImages` was a fixed shape** (`atmosphericHands`,
   `testimonialBackgrounds`) that did not match Sela's needs
   (`atmosphericDetail`, `testimonialAvatars`). Type had to change.
4. **`lib/state.ts`** carried a `"Lumera funnel state"` header comment and
   `lumera.*` sessionStorage keys — not config-driven.
5. **Portal sessionStorage keys** (`lumera.portal.auth/pending`) were hardcoded
   across three files.
6. **The `.ics` download filename** was hardcoded `lumera-appointment.ics`.
7. **The hero breadcrumb** (`Home › Considered care`) and **image `alt` texts**
   (`Lumera Aesthetics …`) were hardcoded in `page.tsx`, not config-driven.
8. **No `membershipCallout` type** existed — Sela needed a structural Skin
   Society block the Lumera config never had.

None were hard to fix, but they mean the "90-minute scaffold per variant"
acceptance test from Session 10 only holds if you also budget for these. A
Session-10.5 cleanup pass that nullable-izes `surgeon`, config-drives the
breadcrumb/alt text, and parameterizes the storage-key prefix and `.ics`
filename would make Variant 2 genuinely closer to a pure data swap.

---

## The three retail deviations — cosmetic, or real?

They read as real, and they compound.

- **6px radius.** On its own, subtle. But across every card, button, input, and
  image container it consistently de-sharpens the editorial register. Lumera's
  2px corners say "gallery"; 6px says "retail."
- **GALLERY → MEMBERSHIPS.** This is the strongest of the three because it is
  *structural*, not stylistic. Surfacing memberships in the primary nav — and
  anchoring it to a real Skin Society section — signals a practice that sells
  recurring care, not a procedure portfolio. A surgical practice has a gallery;
  a retail med spa has a membership.
- **Avatar testimonials.** Editorial brands testify with typography; retail
  brands lean on faces. Three avatar circles above three quotes is an instantly
  recognizable retail-social-proof pattern.

Combined with the DM Sans swap (the single biggest differentiator) and the
sage/coral palette, Sela does not read as Lumera-in-different-colors. It reads
as a different *kind* of practice.

---

## Imagery

7 images generated via Higgsfield. ~8.7 credits used across 10 total
generations (7 keepers + 3 regenerations).

| Image | Model | Result |
|-------|-------|--------|
| `hero-interior.jpg` | Nano Banana Pro | **Strongest.** Bright, airy, coral chair, sage curtains, oak floor — exactly the modern-retail brief. |
| `location-exterior.jpg` | Nano Banana Pro | Strong. Restored brick, sage awning, dogwood trees, walkable South End street. |
| `atmospheric-detail.jpg` | Nano Banana Pro | Strong. Marble, coral roses, sage linen. Clean and bright. |
| `founder-portrait.jpg` | Soul 2.0 | Good after one regen. First attempt baked a "Whitney Cole / med spa" text masthead into the image — "magazine-quality" in the prompt triggered it. Regen with explicit no-text instructions fixed it. |
| `testimonial-avatar-1.jpg` | Soul 2.0 | Good first attempt. |
| `testimonial-avatar-2.jpg` | Soul 2.0 | Good first attempt. |
| `testimonial-avatar-3.jpg` | Soul 2.0 → Nano Banana Pro | **Weakest path.** Soul 2.0 rendered the portrait *inside a screenshot of a photo-editing app* twice (toolbar, thumbnail panel, dock). Switching to Nano Banana Pro on the third attempt produced a clean headshot. |

Two Soul 2.0 failure modes worth noting for future variants: it will bake
**text** into "magazine/headshot" prompts, and it will sometimes render a
portrait **inside a device/app UI frame**. Nano Banana Pro did neither. For
plain photographic portraits with no reference image, Nano Banana Pro was the
more reliable model.

The avatar circles in the design also carry an initials fallback behind the
`<Image>`, so a missing or broken avatar degrades to "SK" / "DR" / "PM" rather
than a broken-image icon.

---

## Brand differentiation — honest assessment

A prospect viewing the Lumera and Sela demos side-by-side would **not**
recognize they share architecture. The differentiators, in order of impact:

1. **Typography.** DM Sans vs. Playfair Display is a register change you feel
   before you read a word. This alone does most of the work.
2. **Palette.** Sage/coral/warm-cream vs. brown/gold/cooler-cream reads as a
   different brand temperature.
3. **Structural changes.** Two-card sort instead of three; a Memberships nav
   item and Skin Society section; no surgical lane, no gallery, no surgeon.
   These change what the practice *appears to do*, not just how it looks.
4. **Voice.** "Pick a category." / "When works for you?" / "Hey, welcome back."
   vs. Lumera's measured editorial copy.

The shared skeleton (sort screen, step indicators, lane structure, embed
pattern, portal) is invisible underneath because every surface that a patient
actually perceives — type, color, copy, imagery, structure — diverges. The
variant system does what it's meant to: it proves RIVR builds to each
practice's real brand register, not a reskinned template.

---

## Deviations from spec

1. **Kicker color.** Spec proposed `#B86E58` but instructed "verify ≥ 4.5:1
   against background." `#B86E58` measures ~3.4:1 against `#F5F0E8` — it fails
   AA for small text. Darkened to **`#A85440`** (~4.6:1) per the spec's own
   verification requirement. Reads as a deep terracotta-coral; the soft coral
   `#D4836F` is retained as the decorative `--color-secondary`.
2. **Display letter-spacing.** Spec said to set `-0.02em` "in `globals.css`,"
   but the display tracking actually lives in per-component utility classes
   (`tracking-[-0.01em]`). Those were swapped to `-0.02em` across five files,
   *and* `--text-{display,h1,h2}--letter-spacing` tokens were added to the
   `globals.css` `@theme` block so the `text-display`/`text-h1`/`text-h2`
   utilities also carry it.
3. **`testimonial-avatar-3` took 3 attempts** (spec budgeted 2). Soul 2.0
   produced the same app-UI artifact on attempts 1 and 2; the third attempt
   switched models to Nano Banana Pro and succeeded. Judged worth one extra
   ~0.9-credit generation rather than ship a broken testimonial face.
4. **`atmospheric-detail.jpg`** was generated and is referenced in
   `config.marketing.images`, but is not placed on the marketing page — the
   spec's Phase 9 integration list only specified hero, founder, testimonials,
   and location. The asset is available for later use.
5. **`components/lane/WhatToExpect.tsx` deleted.** It was an Atlantic-only
   component and became dead code once the Atlantic lane was removed.
6. **`explore/guide` placeholder article body rewritten.** The spec said
   article bodies stay as placeholder, but the inherited placeholder was
   Lumera-surgical (surgeon's fees, anesthesia, surgery). Rewritten to a
   non-surgical retail-med-spa placeholder so it does not contradict "Sela does
   no surgical procedures."

---

## Next session

**Variant 2 — The Devereaux Institute.** Per the variant brief, a founder-led
concierge practice (`voice: "direct-clinical"`). Before scaffolding it,
consider a short Session-10.5 pass on the Lumera base to close the eight
leak points listed above — particularly making `practice.surgeon` nullable,
config-driving the hero breadcrumb and image alt text, and parameterizing the
sessionStorage key prefix. That would bring Variant 2 materially closer to the
intended 90-minute pure-data-swap.
