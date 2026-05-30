# SELA Rebuild Audit — Finishing the Half-Built Twin

**Date:** 2026-05-22
**Scope:** Read-only audit of the current Sela demo (`C:\rivr-funnels\sela`), benchmarked against the rebuilt Devereaux (`rebuild/editorial-magazine-2026-05-22`) and the rebuilt Lumera (`rebuild/multi-tier-hub-2026-05-22`).
**Question:** Devereaux owns *editorial magazine*; Lumera owns *navigable directory*. What register should Sela — the NP-led retail med spa and the cold-email anchor — claim so it reads as a third, distinct practice, and how much of that is already done?
**Method:** Deep-walked Sela (tokens, layout, config, catalog, state, every component family, all funnel routes). Verified what Devereaux and Lumera actually shipped (tokens, fonts, home structure, new component families, new routes, image sets). Read `LUMERA_AUDIT_2026-05-22.md` as the quality bar.
**No files were modified. No demo code was touched.**

---

## The state of play (read this first)

The brief says "Sela is still on the original shared base." **That is not what the code shows, and the correction is the whole story.** Sela has already received a *tokens-and-copy* differentiation pass. What it has *not* received is a *structural* one. It is a half-built twin: repainted, but with the original skeleton.

Here is where the three demos actually sit on the axes a prospect perceives:

| Axis | **Devereaux** (rebuilt) | **Lumera** (rebuilt) | **Sela** (current) |
|---|---|---|---|
| Canvas | Warm cream `#F5EDE2` | Cool porcelain `#ECEDE9` | **Warm cream `#F5F0E8`** |
| Ink | Ink `#1A1A1A` | Graphite `#1E2220` | Green-black `#1F2A24` |
| Accent | Burgundy `#5C2A2F` (mono) | Petrol-teal `#16494A` (mono) | **Sage `#2D4A3E` + coral `#D4836F` (two)** |
| Type | Spectral serif (display+body) | Geist Sans + Geist Mono | **DM Sans + Inter (sans)** |
| Radius | 6px / 0px images | 4px / 0px images | **6px** |
| Layout grammar | Single-column editorial, 9 asymmetric sections, no grids-of-three | Modular bento hub: PathFinder → TierTiles → ServiceMenu → ProviderGrid → Membership | **Shared linear 8-section scroll** |
| Signature object | The Apothecary; `/procedures/[slug]` | The PathFinder hub; `/explore/[tier]` | **None** |
| New component family | `components/editorial/*` | `components/hub/*` | **None — only shared `lane/marketing/ui/wrapper`** |
| Photography | B&W editorial portrait + still-life (10 imgs) | Cool architectural rooms + 3 provider portraits (12 imgs) | **Generic shared set: 1 interior, 1 portrait, 1 detail, 1 exterior, 3 avatars (7 imgs)** |

**The core finding — and it inverts the Lumera finding exactly.** The Lumera audit's killer line was: *"You are differentiating on the axis the prospect cannot see (copy and data) and matching on the axis they can (layout, components, section grammar, type system)."* Sela has done the **opposite half** of that work and stopped. Sela has already differentiated on **two axes the prospect can see** (palette: sage+coral; type: geometric sans vs. both serif and grotesque) **and on the axis they can't** (copy: NP-led, "on the menu" voice, Skin Society membership). What Sela still shares with the family is the **one structural axis that survives a paint job: the linear 8-section section grammar** — the split-image hero, the kicker→headline→subhead cadence, the 2/3/4-column section stack — identical to *pre-rebuild* Devereaux and *pre-rebuild* Lumera. Both of those demos broke that grammar in their rebuild (editorial column / bento hub). Sela never did.

**And it hides the one asset that proves its category.** `lib/catalog.ts` holds **3 categories / 16 fully-priced services** — Tox "From $12/unit," HydraFacial "From $245," IPL "From $385," and so on. A retail med spa *is* its price menu; price-shopping across a visible menu is the entire transactional behavior of the target buyer. **None of those 16 prices appear anywhere on the marketing site.** They are locked three clicks deep inside the `/coastline` funnel (`ServiceRow.tsx` renders them only at `coastline/[categoryId]/services`). Sela differentiates on data it then buries.

So the rebuild brief for Sela is *not* "differentiate it" (palette/type/copy are done and good). It is narrower and cheaper: **break the shared section grammar, surface the menu, soften the shell, and re-shoot the photography** — and fix the Charlotte→Florida hygiene problem on the way through. Sela is the *closest to done* of the three and the *most strategically important*, which is a good place to be.

One more thing worth saying plainly: **Sela's biggest twinning risk is now Devereaux, not Lumera.** Lumera left the warm-cream island for cool porcelain. That leaves Devereaux and Sela as the only two warm-cream demos, and their creams are nearly the same value (`#F5EDE2` vs `#F5F0E8`). At thumbnail, the things keeping them apart today are *sans-vs-serif* and the *dark-sage membership band*. That is thinner than it should be, and it's the thing the rebuild has to widen.

---

# Perspective 1 — RIVR Founder (Thor): strategic positioning

### Verdict
Sela is your most-finished demo and you may not have clocked it: the palette, type, voice, membership block, and NP-led config are all already in place and all on-brief. What's missing is the *shape*. Sela still wears the template's skeleton — the same split-hero-then-section-stack every shared-base demo had — so at a glance it reads as "Devereaux's cream cousin who switched to a sans serif," not as a categorically different kind of business. The fix is the cheapest of the three rebuilds because you're not inventing a register, you're *expressing one you already chose*: turn the home into a **price-forward retail menu**, soften the shell so it reads friendly-retail not editorial-heritage, show the three-person bench you already have in config, and re-shoot the seven generic stock images into lifestyle warmth. Do that and Sela stops being a recolored twin and becomes the thing your cold email promises: "here's the booking site we'd build for *your* med spa."

### Specific observations about what currently exists
- **The differentiation that's done is genuinely good.** `globals.css:17-34` ships sage `#2D4A3E` + coral `#D4836F` on cream `#F5F0E8`; `layout.tsx:8` ships DM Sans. `config.ts` is fully NP-led (`surgeon: null`, `leadPractitioner: "Whitney Cole, NP-C"`), carries a real `membershipCallout` (Skin Society, $99/mo), and a "What's on the menu" voice. This is *not* the raw shared base — someone did a real first pass.
- **But the home is the shared base, untouched.** `app/page.tsx` is the linear 8-section scroll: hero (split, image right) → whatWeDo (2-col) → founder (portrait+prose) → trustSignals (4-col) → membership → testimonials (3-col cards) → faq → atmospheric image → location (split) → finalCta (centered). This is the *exact* grammar Devereaux's `app/page.tsx` and Lumera's `app/page.tsx` both *threw away* in their rebuilds.
- **The catalog is the asset and it's invisible.** 16 priced services in `lib/catalog.ts`; zero appear on the marketing site. Devereaux surfaces its work as editorial procedure rows; Lumera surfaces its catalog as a priced `ServiceMenu` on the home. Sela surfaces nothing.
- **The bench exists and is hidden.** `config.ts:188-192` lists three providers — Whitney Cole NP-C (injector), Becca Maddox RN (skin), Riley Tan LE (laser). Only Whitney appears on the home (founder section). Becca and Riley render *nowhere* except the time-picker dropdown. A 3-person team is a retail differentiator Devereaux (1 surgeon) can't run and you're sitting on it.
- **It correctly dropped the consult lane already.** Sela has only `/coastline` (time-first booking) + `/explore` (guide) + `/sort`. There is **no `/atlantic` consult lane** (Devereaux and Lumera both keep it). That's the right call for a no-consult, time-first retail spa — a genuine, already-made structural decision in Sela's favor.

### Where it falls short as the cold-email anchor
- It looks like a recolored Devereaux at thumbnail (shared cream, shared section stack), which undercuts the "three different practices" pitch precisely where it matters most — the demo you lead with.
- It tells a retail story in editorial furniture. "Same-week appointments," "From $12/unit," "book in under a minute" is retail copy sitting inside a slow, image-led, magazine-cadence layout. The medium contradicts the message.
- Charlotte, NC is wrong for the target (FL/Southeast) and it's *everywhere* (see Perspective 5) — a live hygiene bug in the anchor demo.

### What it needs to become
1. **A menu-first home.** The price list is the hero's neighbor, not a buried funnel step.
2. **A softer, brighter, friendlier shell** — separate it from Devereaux's muted heritage cream and 6px corners.
3. **A visible 3-person bench** and a **prominent membership ladder** (retail revenue concentrates in membership).
4. **Lifestyle photography** — hands at work, product/botanical detail, bright rooms — replacing the 7 generic stock images.

### References
- **Heyday, Glowbar, Skin Laundry** — retail-membership facial chains; the homepage *is* a price menu + a membership pitch.
- **Ever/Body, SkinSpirit** — modern injectable-led med spas; price-forward, book-by-service, mobile-first.
- **Milk Makeup / Glossier / Topicals** — the warm, friendly, slightly playful retail-beauty register (color + roundness) that separates "retail spa" from "clinic" and "magazine."

---

# Perspective 2 — NP-led retail med spa owner (the target prospect)

*You own a 5-person med spa in Florida. NP does tox and filler, an RN runs skin, an LE runs laser. Most patients book on their phone in the evening and already know they want a HydraFacial or their tox refill. The email said "Sela is the kind of site we'd build for a practice like yours." You opened it on your phone.*

### Verdict
This is *close* to my world — closer than I expected. The voice is dead-on: Whitney's note about talking someone *out* of filler, "you'll never get a number thrown at you in the first five minutes," "no-brainer if you're a regular" — that's how my best injector actually talks, and the $99 membership pitch is exactly my business model. But the page makes me *scroll and read* like it's a brochure about a person, when what my patients want is to see the menu, see a price, and grab a Thursday-evening slot. I have to hit "Book Now," then pick between "Book a treatment" and "Explore," then pick a category, *then* I finally see that a HydraFacial is $245. On my phone, at 9pm, that's three taps too many before a price. And it shows my one NP but not my RN or my LE — patients ask for Becca by name. The bones of my business are all in here; they're just arranged like an essay instead of a menu.

### What reads right for retail
- **The copy.** `config.ts` founder paragraphs, testimonials, and FAQ are genuinely retail-confident and NP-warm. "I trust a place that talks me out of spending money." "Most members break even with one HydraFacial and one tox visit per quarter." This is the strongest single asset in the demo and barely needs touching.
- **The membership block exists and looks like money.** `page.tsx:217-261` renders the Skin Society panel as a filled sage band with coral check-marks and four benefits. That's the right instinct — it's just buried at section 5 of 10.
- **Same-week, card-on-file, no-consult-for-tox** framing (hero subhead, FAQ #1, finalCta) matches how I actually book.

### What reads wrong / too borrowed
- **Price is hidden.** My patients price-shop. `From $12/unit`, `From $245`, `From $385` all exist in `catalog.ts` and none show until they're inside the funnel. A med spa homepage without a menu feels like a restaurant that won't show prices.
- **"Two ways to start" is consult-spa framing, not retail framing.** `whatWeDo` (`config.ts:226-243`) makes me *choose a path* ("Treatments" vs "Not sure yet?"). My patients don't want a path-chooser; they want the menu. The "two ways to start" / `/sort` triage is a vestige of the multi-lane base — for me it's friction.
- **My team is invisible.** Two of my three providers never appear. No "meet the team," no "book with Becca."
- **It's slow and tall.** A 70vh full-bleed atmospheric image (`page.tsx:321-333`) and big editorial whitespace are lovely for a surgeon's brand essay; on my phone they're just more scrolling between me and a slot.

### Mobile (390px) walkthrough
- **Works:** the header collapses to a top drawer (`MarketingHeader.tsx:86-141`); the hero stacks; the membership benefits stack; cards are single-column.
- **Doesn't:** primary CTA routes to `/sort` (an interstitial), not to booking. No sticky "Book" affordance — once I scroll past the hero, the CTA is gone until the footer. The calendar (`coastline/time/page.tsx`, 14 days × 18 slots) is good but lives four taps deep. The 70vh atmospheric image is dead screen real estate on a phone. Prices require leaving the home page entirely.

### What's missing that I'd expect
A visible price menu; a sticky mobile book button; a team section; the membership higher up; and a Florida address (it says Charlotte).

### References
- **Heyday / Glowbar** (menu + membership as the homepage), **Ever/Body** (book-by-service, price-forward, mobile), **Mindbody/Boulevard booking patterns** (sticky book, slot-first).

---

# Perspective 3 — Prospect comparing all three demos at thumbnail (50% zoom, three tabs)

### Verdict
Two of these read as clearly different businesses; the third reads as a cousin of the first. **Lumera is unmistakable** — cool grey-white, a gridded bento of tiles with mono labels and petrol-teal, dense and clinical. **Devereaux is unmistakable** — warm cream, a big serif headline over a b&w portrait, columnar and slow. **Sela today sits between "its own thing" and "Devereaux in a sans serif."** It shares Devereaux's warm cream canvas and the same split-hero-then-section-stack rhythm, so the eye groups them. What rescues Sela at thumbnail is doing real work on *two* visible cues — the geometric sans (vs. Devereaux's serif) and the **dark-sage filled membership band with coral accents**, which is a color event nothing in Devereaux has. But that's a thin margin for the demo you lead with.

### Where Sela twins with Devereaux (the live risk)
- **Same warm cream.** `#F5F0E8` vs `#F5EDE2` — same value, same family. The Lumera audit's "cream is the gravity well" warning lands directly here: with Lumera gone cool, Sela and Devereaux are the last two on the cream island.
- **Same section grammar.** Split image-right hero → kicker→headline→subhead sections → a portrait-and-prose founder block → a centered closing CTA. `app/page.tsx` in both follows the same beat sheet. Devereaux *broke* its version (editorial column, image-left procedure rows, drop-caps); Sela's is still the base beat sheet.
- **Same 6px radius, same hairline-border idiom** (`border-warm-border` everywhere in both).

### Where Sela twins with Lumera
- Almost nowhere visually — warm vs cool, cream vs porcelain, two-accent vs mono, DM Sans vs Geist+Mono. **But** note the green proximity: Sela's sage primary `#2D4A3E` and Lumera's petrol accent `#16494A` are close in hue/value. They don't twin *today* because the surrounding canvases differ (warm cream vs cool porcelain) and Sela pairs sage with coral. It's a thing to hold, not a current problem.

### Where Sela already succeeds at distinctness
- **The two-accent sage+coral system** — neither other demo uses two accents. This is Sela's strongest at-thumbnail signature and it's already shipped.
- **DM Sans** — geometric, slightly rounded, friendlier than Devereaux's serif and warmer than Lumera's Geist. Reads "approachable retail."
- **The sage membership band** — a saturated dark-green block mid-page is a silhouette event the other two don't have.

### The thumbnail takeaway
Sela has *won the type and accent fight* and is *losing the canvas-and-shape fight to Devereaux*. The rebuild's at-a-glance job is therefore narrow: (1) move the cream off Devereaux's exact value (brighter, blush-warm), (2) break the section stack into a retail grid, (3) soften the corners so the silhouette reads friendly. Those three moves alone separate the thumbnails.

---

# Perspective 4 — Senior frontend engineer reviewing structural shape

### Verdict
Sela proves the token layer already diverged cleanly — `globals.css` and `config.ts` carry a complete sage/coral/cream + DM Sans identity, and the shared (funnel) engine restyles for free through it. What never happened is the second half of the proven playbook both other rebuilds ran: **add a practice-specific component family + break the home grammar + (optionally) add a route family.** Devereaux added `components/editorial/*` + `/procedures/[slug]`; Lumera added `components/hub/*` + `/explore/[tier]`. Sela added **neither** — it has only the shared `lane/marketing/ui/wrapper` families and a config-driven `app/page.tsx` that is verbatim the base linear scroll. The rebuild is therefore a *home rewrite + a new `components/retail/*` family + a token softening pass*, leaving the funnel engine (the genuine, shared-stable asset) alone.

### What's shared and load-bearing — DO NOT refactor, restyle via tokens only
- `lib/catalog.ts` — 3 categories / 16 priced services + provider list + Explore interests/content library. **The substance. Untouched asset.** Surface it; don't rewrite it.
- `lib/state.ts` — Coastline + Explore sessionStorage state machines (note: *no* atlantic state — Sela already pared this down). Keep.
- `app/(funnel)/coastline/**` (category → services → time → details → confirmation) and `app/(funnel)/explore/**` (interests → email → guide) and `portal/**`. The booking engine. Keep; inherits new tokens for free.
- `components/lane/{CategoryCard,ServiceRow,LaneCard,BookingSummary,StepIndicator,Field,InterestCard}.tsx`, `components/ui/*`, `components/icons/*`, `components/wrapper/*`. Keep; restyle through tokens.

### What's Sela-specific today
- `config.ts` (NP-led, Skin Society, menu voice), `globals.css` token values, `layout.tsx` fonts. Already differentiated.
- The `whatWeDo` 2-column (vs the base 3-column) and the inline membership section in `app/page.tsx:217-261`. The only two home-level deviations from base.

### What Sela has that the other two don't
- Honestly: **less.** It's the *leanest* of the three (2 lanes vs 3; 16 services vs Lumera's 22; 1 component family count vs their 2). Its only structural "extra" is the inline membership block. This is fine — retail wants shallow — but it means Sela has no signature component to build *around* yet.

### What Sela is missing that retail context demands (build as `components/retail/*`)
1. **`PriceMenu.tsx` + `TreatmentCard.tsx`** — the retail grid: name / price / duration / tap-to-book, grouped by the 3 categories, rendered **on the home**. Reads `lib/catalog.ts` (data already exists; `ServiceRow.tsx` is the funnel-side precedent to mirror). *This is the signature.*
2. **`MembershipLadder.tsx`** — extract the inline `page.tsx:217-261` block into a prominent, promoted component (savings math, "break-even" framing already in copy).
3. **`ProviderRow.tsx` / team section** — render the 3 providers from `config.practice.providers` (currently unused on the home). Warm, book-with-this-person.
4. **`MobileBookBar.tsx`** — sticky bottom "Book" bar for the mobile-first, evening-traffic audience. Nothing like it exists.
5. **`CategoryNav.tsx`** (optional) — sticky anchor pills (Injectables · Skin · Laser · Membership) for a flat retail home.

### Where the Lumera-rebuild updates are NOT yet reflected in Sela
Sela forked *before* Lumera rebuilt, so it carries the **old warm-cream shared base**, not Lumera's cool tokens — which is *correct*; Sela should not inherit Lumera's porcelain/Geist. But two genuinely shared, lane-agnostic improvements from the rebuild era should be checked and back-ported if they're upgrades and not register-specific:
- Verify `components/lane/*` and `components/ui/*` are at parity with the rebuilt versions for *behavioral* fixes (a11y, focus rings, reduced-motion) — restyle, don't import the cool look.
- The funnel chrome (`StepIndicator`, `BookingSummary`, `Field`) should be confirmed against the latest shared behavior. (Token values stay Sela's; only behavior parity matters.)

### Layout grammar Sela should adopt
**Flat retail menu, not a hub and not a column.** Home = compact hero → **PriceMenu grid (the spine)** → membership ladder → bench → proof → location → CTA, with a sticky mobile book bar. No `/explore/[tier]` routes (see Perspective synthesis / anchor 4). The home is a *menu board*, not a lobby (Lumera) or a magazine (Devereaux).

### References (engineering patterns)
- **Devereaux `components/editorial/*` and Lumera `components/hub/*`** — the in-repo, proven template for "add a primitive family, rewrite the home, leave the funnel." Mirror the *method*, invert the *output* (retail grid, not column or bento).
- Next 16.2.6 conventions per `AGENTS.md` (`params` is a Promise) — only relevant if you add any dynamic route; the flat recommendation avoids it entirely.
- `shadcn/ui` (Stone base) already present; `TreatmentCard`/`PriceMenu` slot in with no framework change.

---

# Perspective 5 — Brand strategist on coherence and voice

### Verdict
Sela's *voice* is the most finished and most coherent of the three demos — and that's the surprise. Where Lumera's copy still read as a single-doctor concierge note bolted onto a multi-tier practice, Sela's copy reads, top to bottom, as **one practice with one personality**: a high-volume, no-BS, NP-led retail spa run by someone who'd rather keep you as a member than upsell you once. "I'll tell you the truth even when it costs us a booking." "Good aesthetics is often knowing when to do less." "No-brainer if you're a regular." That is a real, ownable voice — retail-confident, time-respecting, warm-without-being-precious. The brand problem isn't the words; it's that the words are wearing the wrong clothes. The copy says "fast, friendly, transparent menu"; the layout says "slow, editorial, image-led essay." The rebuild's brand job is mostly to make the *visual register catch up to the verbal one that already exists.*

### What voice Sela should claim (and largely already has)
**Retail-confident, time-respecting, transactional-without-being-cold, NP-led-warm.** The "on the menu" framing (`whatWeDo.kicker: "What's on the menu"`) is the proprietary verbal object — Sela's equivalent of Devereaux's Apothecary or Lumera's PathFinder. Lean into it: the menu is the brand.

### Where the copy hits
- **Founder note** (`config.ts:244-252`) — perfectly on-register. Keep as-is.
- **Testimonials** — specific, money-aware, retail-real ("I did the math on my Skin Society year"). Keep.
- **FAQ** — answers the exact transactional questions a retail patient asks (consult-or-not, cancellation, membership math, payment plans). Keep.
- **Membership copy** — concrete break-even math. Keep.

### Where the copy still betrays the Lumera fork
- **"Two ways to start."** (`whatWeDo.headline`). This is triage framing inherited from the multi-lane base. A pure time-first retail spa shouldn't open by asking you to *pick a path*; it should open with the menu. Rewrite `whatWeDo` from a path-chooser into a menu intro, or replace it outright with the `PriceMenu`.
- **`/sort` "How would you like to start?"** with "Two ways to start. You can change your mind anytime." — gentle, but it's a consult-era interstitial standing between the patient and a slot. For Sela it's friction dressed as reassurance.
- **The `voice` config field is incoherent and likely dead.** `config.ts:9` header comment says *"Voice register: modern-direct"*; `config.ts:207` sets `voice: "playful-luxe"`; the type union (`config.ts:168`) offers `"clinical-warm" | "playful-luxe" | "direct-clinical"` — none of which is "modern-direct." The field renders nowhere (same dead-field smell flagged in the Lumera audit). Pick one, fix the comment, or delete the field.

### The Charlotte, NC → Florida problem (hygiene — fix in the rebuild)
Charlotte is not a stray string; it's threaded through the whole config and must be changed *consistently* to a Florida market (recommend **Tampa** — strong neighborhood names, 813 area code, dense target demographic; Naples/Sarasota are alternates). Every occurrence:
- `config.ts:179` `location: "Charlotte, NC"`
- `config.ts:180` `address: "1208 East Boulevard\nCharlotte, NC 28203"`
- `config.ts:181` `phone: "(704) 555-0182"` — **704 is a Charlotte area code** → change to 813 (Tampa).
- `config.ts:219` `hero.kicker: "Charlotte med spa"`
- `config.ts:222` `hero.subhead: "...Charlotte locals welcome."`
- `config.ts:279,285,291` testimonial `treatment` fields: **"South End", "Dilworth", "Myers Park"** are all *Charlotte neighborhoods* → swap to Tampa neighborhoods (e.g., Hyde Park, South Tampa, Westshore).
- `config.ts:333-342` `location.headline`, `addressLines`, `directionsUrl` (the maps query string hardcodes "Charlotte+NC").
- `app/page.tsx:71` the breadcrumb "Home › Charlotte med spa" (derived from kicker — fixes itself if kicker changes).
- `app/page.tsx:95` hero image alt text is generic ("sage and coral accents") — fine, but re-verify after image swap.

This is ~10 edits in one file plus one maps URL. Low effort, but it's a *credibility landmine* in the anchor demo — a Florida prospect reading "Charlotte locals welcome" knows instantly it's a template.

### References
- **Glossier / Topicals / Milk** — warm, direct, friendly-confident retail-beauty voice (Sela already has this).
- **Heyday membership copy** — the "the math works, just join" register Sela's membership copy already nails.

---

# Recommended strategic anchors (the decisions to lock before the rebuild prompt)

The anticipated direction (cream + sage + coral / DM Sans / retail grid / flat structure) is **directionally correct and should be confirmed — with four specific adjustments** that the side-by-side against rebuilt Devereaux forces.

### Anchor 1 — Palette: CONFIRM cream+sage+coral, with three adjustments
The instinct is right; the *execution* needs to actively separate from Devereaux's cream and Lumera's petrol.

- **Brighten and blush the canvas.** Move off Devereaux's exact cream value. Proposed **`#FBF6F1`** (a brighter, slightly pink-warm porcelain-blush) instead of `#F5F0E8`. Rationale: Devereaux's `#F5EDE2` is a *muted, yellow-oat heritage cream*; a brighter, pinker, fresher white reads "retail / lifestyle / 2026," not "editorial / heritage," and the brightness itself is a thumbnail differentiator from both the muted Devereaux cream and the cool Lumera porcelain.
- **Promote coral from decorative to the dominant CTA color.** Today the primary button is sage (`page.tsx:8-13`, `bg-primary`). Make the **most-repeated element on the page — the Book button — coral/terracotta** (propose a deepened **`#C26B52`** for AA contrast with white; verify ≥4.5:1). Rationale: a warm-coral CTA is instantly distinct from Devereaux's burgundy CTA and Lumera's graphite/petrol CTA, and it's the single highest-frequency visual token on a booking site. Keep sage as the structural dark (membership band, headings accents, text).
- **Push sage warmer/greener to clear Lumera's petrol.** Shift `#2D4A3E` toward an olive-garden sage (propose **`#3E5C49`**) so it can never be confused with Lumera's blue-green petrol `#16494A` when both appear at thumbnail.
- Keep coral kicker `#A85440` (AA-verified) for micro-labels.

**Net:** cream→**blush-porcelain `#FBF6F1`**, sage→**`#3E5C49`** (structural dark), coral→**`#C26B52`** (promoted to CTA) + `#D4836F` (decorative). Distinct from Devereaux (muted cream + mono burgundy + serif) and Lumera (cool porcelain + mono petrol + grotesque) on canvas brightness, accent count, accent hue, and CTA color simultaneously.

### Anchor 2 — Typography: CONFIRM DM Sans, add a radius move
- **Keep DM Sans** for display (`layout.tsx:8`). It's the correct choice: geometric, slightly rounded, warmer than Geist, and categorically not-serif vs Devereaux. No change needed. Inter for body is fine; optionally run DM Sans for both to maximize the rounded-warm personality (low priority).
- **The cheap, high-impact addition is RADIUS.** Devereaux is 6px, Lumera is 4px, Sela is *also 6px* (`globals.css:34`) — a missed differentiator. **Soften Sela to ~12px cards / pill (full) buttons / 8px inputs.** Rationale: rounded corners read "friendly retail," pill CTAs are tap-friendly for mobile-first evening booking, and a softer silhouette separates Sela's thumbnail from both sharper-cornered siblings. This is one token change with an outsized at-a-glance payoff.

### Anchor 3 — Layout grammar signature: the PRICE MENU is the homepage
This is the defining structural moment and the answer to "what is Sela's signature object." Devereaux's signature is the editorial column + Apothecary; Lumera's is the PathFinder hub. **Sela's is the menu board.**
- A **`PriceMenu` grid** of `TreatmentCard`s (name / from-price / duration / tap-to-book), grouped by Injectables · Skin · Laser, rendered **high on the home** as the spine — directly after a compact hero. The 16 priced services in `catalog.ts` finally become visible.
- **Calendar-forward + mobile-first:** a **sticky `MobileBookBar`**, and the `/coastline` calendar (already built, `coastline/time/page.tsx`) promoted as the obvious next tap from any treatment card.
- **Membership ladder prominent** (extract + promote the inline block above the proof/testimonials).
Pick *the menu* as the one signature. It is structurally impossible for Devereaux (editorial) or Lumera (bento hub) to copy without becoming Sela.

### Anchor 4 — Spoke routes: NO. Stay flat.
Sela does **not** need `/explore/[tier]` dynamic routes (Lumera's move). Rationale: Lumera *earned* hub-and-spoke with 5 categories / 22 items / 3 providers / 3 lanes — breadth that needs wayfinding. Sela is the opposite thesis: **shallow, flat, time-first, everything visible at once.** 3 categories / 16 services fit comfortably on one scrollable menu with anchor navigation (`#injectables`, `#skin`, `#laser`, `#memberships`). Adding tier routes would *contradict* the retail thesis (more clicks, more wayfinding = less transactional) and re-borrow Lumera's structure. Keep the existing flat routes; surface everything on the home; route treatment cards directly into `/coastline`. **Recommend also bypassing the `/sort` interstitial for the primary CTA** — home "Book" → `/coastline` directly (true time-first), keeping "Explore" as a clearly secondary link. `/sort` can survive for the "not sure" entry but shouldn't gate the main flow.

---

# Photography direction

Sela ships **7 generic shared-base images** (`public/images/sela/`: `hero-interior`, `founder-portrait`, `atmospheric-detail`, `location-exterior`, 3 tiny `testimonial-avatar-*`). This is the weakest, most template-revealing asset — it's the same "empty warm interior + single portrait" set the base shipped, with none of the retail-lifestyle warmth the category needs. It must be re-shot, and it must read as **neither** Devereaux's editorial b&w portraiture **nor** Lumera's cool architectural rooms.

**Sela's genre: warm lifestyle, hands-and-product, treatment-in-progress, bright natural light.** The image set needed:
1. **Hero — bright, warm treatment room or candid welcome moment** (sunlit, blush/sage accents, plants, *not* a cool empty architectural space). Replaces `hero-interior`.
2. **Hands at work** — an injector's gloved hands mid-treatment, or a HydraFacial in progress, close and warm. The signature lifestyle shot. (New.)
3. **Botanical / product detail** — serums, a plant, soft warm still-life. Replaces `atmospheric-detail`. (Sela's equivalent of the Apothecary still-life, but retail-product not apothecary-vial.)
4–6. **Three provider portraits** — Whitney (NP), Becca (RN), Riley (LE) — *warm, friendly, bright natural light, approachable/smiling*. Explicitly **not** Devereaux's editorial b&w and **not** Lumera's neutral-background documentary. Currently only a single generic founder portrait exists. (3 new.)
7. **Bright exterior / storefront** in a Florida-plausible setting (warm daylight, greenery). Replaces `location-exterior`.
8. *(optional)* A candid client / waiting-area lifestyle moment for the membership or proof band.

Replace the 3 avatar thumbnails with the provider portraits' crops or keep initials-fallback (already implemented, `page.tsx:48-56`).

---

# Component additions / removals

**Build new (`components/retail/*` — mirror `editorial/*` and `hub/*`):**
- `PriceMenu.tsx` + `TreatmentCard.tsx` — the signature retail grid (reads `catalog.ts`).
- `MembershipLadder.tsx` — extract + promote the inline `page.tsx:217-261` block.
- `ProviderRow.tsx` — the 3-person bench (reads `config.practice.providers`).
- `MobileBookBar.tsx` — sticky mobile booking CTA.
- `CategoryNav.tsx` *(optional)* — sticky anchor pills for the flat menu.

**Rewrite:** `app/page.tsx` (linear 8-section → menu-first retail home). `globals.css` token *values* (brighter canvas, promoted coral CTA, warmer sage, softer radius — names unchanged so the funnel restyles for free). `MarketingHeader`/`MarketingFooter` restyle (softer radius, coral CTA, Florida details).

**Keep + restyle via tokens (do NOT refactor):** `lib/catalog.ts`, `lib/state.ts`, all `app/(funnel)/coastline/**` + `explore/**` + `portal/**`, `components/lane/*`, `components/ui/*`, `components/icons/*`, `components/wrapper/*`. These inherit the new tokens automatically.

**Remove / reconsider:** the full-bleed 70vh atmospheric break (`page.tsx:321-333`) — dead scroll on mobile, replace with a tighter band or cut. The `/sort` gate on the primary CTA (keep the page, drop it from the main flow). The dead/incoherent `voice` config field.

---

# Copy direction

- **Preserve nearly all of it.** Founder note, testimonials, FAQ, membership copy, and the "on the menu" framing are the strongest, most coherent voice in the three-demo set. Do **not** rewrite the voice.
- **Rewrite `whatWeDo`** from "Two ways to start" (path-chooser, Lumera-fork residue) into a menu intro — or replace with the `PriceMenu` directly.
- **De-gate `/sort` copy** from the main flow (keep for the "not sure" path).
- **Fix Charlotte → Tampa** consistently across the ~10 occurrences listed in Perspective 5, including the testimonial neighborhood names and the maps URL and the 704→813 area code.
- **Resolve the `voice` field** incoherence (comment says "modern-direct," value says "playful-luxe," type allows neither) — set to a real value or delete.

---

# Risks called out

- **Cream-twin-with-Devereaux is the #1 risk.** Holding Sela on Devereaux's exact cream value (`#F5F0E8`≈`#F5EDE2`) while *also* keeping the shared section grammar = a recolored twin. Mitigation is non-negotiable: brighter blush canvas **and** broken grammar (retail grid) **and** softer radius. Any one of these alone is insufficient; the warm-cream gravity well is strong (the Lumera audit's central warning).
- **Sage-vs-petrol proximity.** Sela's sage `#2D4A3E` and Lumera's petrol `#16494A` are close; if Sela's sage is used as a large fill (the membership band) near a cool-leaning cream, it can drift toward Lumera's accent. Mitigation: push sage warmer (`#3E5C49`) and always pair it with coral so the *combination* (never the green alone) carries the identity.
- **Coral contrast.** Promoting coral to the CTA color risks failing WCAG AA on white text. Verify the deepened `#C26B52` (or darker) hits ≥4.5:1 before locking; the existing kicker already had to be darkened from spec for this exact reason (`globals.css:26-29`).
- **Retail grid reading as e-commerce / Shopify.** A price grid can look like a storefront. Mitigation: generous whitespace, the lifestyle photography (load-bearing — don't skip it), warm rounded cards, and the NP-warm copy keep it "boutique med spa," not "checkout."
- **Over-rebuilding.** Sela is the *least* in need of structural invention — the temptation is to give it a Lumera-style hub or Devereaux-style editorial flourish. Both would be wrong. The thesis is *flat, fast, menu-first*. Resist adding routes, lanes, or signature interactions beyond the menu.
- **Touching the funnel.** `app/(funnel)/**`, `lib/state.ts`, `lib/catalog.ts`, `components/lane/**` are shared-stable assets. Restyle via tokens only.

---

# Imagery budget estimate

**~8–9 Higgsfield generations** (1 hero, 1 hands-at-work, 1 botanical/product still-life, 3 provider portraits, 1 exterior, 1–2 candid/lifestyle). The Lumera and Devereaux rebuilds each ran ~6–9 generations; Devereaux's run cost **~14.7 credits** including one Soul-2.0 artifact retry (per the Lumera audit note). Budgeting the same model and a realistic retry rate (provider portraits often need a second pass for warmth/expression):

- **8–9 base generations** + **~3 retries** ≈ **11–12 billed generations.**
- At the Devereaux run's effective rate (~14.7 credits / ~9 gens ≈ 1.6 credits/gen), estimate **≈ 16–20 credits**, call it **~18 credits with a safety margin.**
- **Run a `balance` check and a cost preflight + Thor approval before generating**, per the Devereaux/Lumera precedent.

---

# Sequence question — does the booking lane need adjustment?

**No structural change; restyle + promote only.** Sela's time-first lane is `/coastline`: category → `[categoryId]/services` → `time` → `details` → `confirmation`. The `time` step (`coastline/time/page.tsx`) already builds a 14-day × 18-slot calendar with deterministic availability, provider selection, and a booking summary — a genuine time-first widget. There is **no `/atlantic` consult lane** (correctly absent — Sela pared it before this audit). So the lane *works as-is for the category* and only needs:
1. **Token restyle** (inherits the new palette/radius for free).
2. **Promotion, not modification:** route `TreatmentCard` taps on the home directly into `/coastline/[categoryId]/services` (or pre-select the service and jump to `time`), and let the home `PriceMenu` be the new front door — so the patient reaches the calendar in **2 taps, not 4**.
3. **Bypass `/sort` for the primary CTA** (time-first patients shouldn't be triaged).

The `atlantic` lane question is moot — Sela doesn't have one and shouldn't. The `explore` guide lane stays as the gentle "not sure" path, unchanged but restyled.

---

## Sequencing recommendation (mirrors Devereaux/Lumera: tokens → imagery → primitives → home → verify)

1. **Phase A — Token softening (S–M).** `globals.css`: brighter blush canvas, warmer sage, promoted coral CTA, ~12px/pill radius. `config.ts`: Charlotte→Tampa (all occurrences), fix `voice` field. *Biggest thumbnail break, cascades into the funnel for free.*
2. **Phase B — Imagery (M).** Higgsfield warm-lifestyle set (preflight + approval). The fastest genre break from both siblings.
3. **Phase C — Retail primitives (M–L).** `components/retail/*`: `PriceMenu` + `TreatmentCard`, `MembershipLadder`, `ProviderRow`, `MobileBookBar`.
4. **Phase D — Home rewrite (L).** `app/page.tsx`: compact hero → PriceMenu spine → membership ladder → bench → proof → location → CTA + sticky mobile bar. Rewrite `whatWeDo`. Restyle header/footer.
5. **Phase E — Flow promotion (S–M).** Treatment cards → direct into `/coastline`; de-gate `/sort`. No funnel-engine edits.
6. **Phase F — Verification.** Headless render home + coastline + explore; zero console errors; images load; **390×844 mobile: menu legible, sticky book bar works, no overflow, calendar reachable in 2 taps**; **side-by-side at 50% vs Devereaux *and* Lumera — confirm three distinct practices** (the whole point).

---

*End of audit. No demo code or other files were modified. Output written to `./SELA_AUDIT_2026-05-22.md`.*
