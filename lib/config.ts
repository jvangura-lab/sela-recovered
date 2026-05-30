/**
 * Practice configuration, the single source of truth for everything that
 * varies between practices (variants). All brand identity, copy, providers,
 * and marketing-site content lives here. Components and pages MUST read from
 * this object rather than hardcoding any practice-specific string.
 *
 * Variant: Sela Aesthetic Studio, Destin, FL. High-volume retail-modern
 * med spa, NP-led (no surgeon). Voice register: playful-luxe (retail-warm).
 */

export type Provider = {
  id: string;
  name: string;
  role:
    | "surgeon"
    | "injector"
    | "specialist"
    | "skin-specialist"
    | "laser-technician"
    | "coordinator";
  /** Short display title for the team grid (e.g. "Lead Injector · NP-C"). */
  title: string;
  /** One-line, on-voice bio for the team grid. */
  bio: string;
};

export type Surgeon = {
  name: string;
  title: string;
};

/** Lead practitioner for NP-led practices that have no surgeon. */
export type LeadPractitioner = {
  name: string;
  title: string;
};

export type Wordmark = {
  /** The display word, typically the practice's short name. */
  primary: string;
  /** The small-caps subhead under the primary, usually a category descriptor. */
  secondary: string;
};

export type Practice = {
  name: string;
  shortName: string;
  tagline: string;
  marketingUrl: string;
  wordmark: Wordmark;
  /** Short city + state, e.g. for form placeholders. */
  location: string;
  /** Full address (line-break separated lines acceptable). */
  address: string;
  phone: string;
  /** Null for NP-led practices with no surgeon (e.g. Sela). */
  surgeon: Surgeon | null;
  /** Lead practitioner, used when surgeon is null. */
  leadPractitioner: LeadPractitioner;
  providers: Provider[];
};

export type MarketingNavItem = { label: string; href: string };

export type MarketingHero = {
  kicker: string;
  headline: string;
  subhead: string;
  primaryCta: string;
  secondaryCta: string;
};

export type MarketingFounder = {
  kicker: string;
  headline: string;
  paragraphs: string[];
};

export type MarketingMembershipCallout = {
  kicker: string;
  headline: string;
  body: string;
  cta: string;
  benefits: string[];
};

/**
 * Structured membership plan, the single source of truth for the Skin Society
 * offering as it surfaces inside the booking funnel. Discounts are decimals
 * applied to a service's priceFromCents based on its categoryId. Display copy
 * stays in step with marketing.membershipCallout (same headline/benefits).
 */
export type MembershipPlan = {
  name: string;
  monthlyPriceCents: number;
  monthlyPriceDisplay: string;
  perCategoryDiscount: {
    injectables: number;
    skin: number;
    laser: number;
  };
  benefits: string[];
  joinCta: string;
};

export type MarketingFinalCta = {
  kicker: string;
  headline: string;
  subhead: string;
  cta: string;
};

export type Testimonial = {
  quote: string;
  attribution: string;
  treatment: string;
};

export type MarketingTestimonials = {
  kicker: string;
  headline: string;
  items: Testimonial[];
};

export type FaqItem = { question: string; answer: string };

export type MarketingFaq = {
  kicker: string;
  headline: string;
  items: FaqItem[];
};

export type MarketingLocation = {
  kicker: string;
  headline: string;
  addressLines: string[];
  phone: string;
  email: string;
  hours: { day: string; time: string }[];
  directionsUrl: string;
};

export type MarketingImages = {
  heroInterior: string;
  locationExterior: string;
  membershipDetail: string;
  /** Warm category accent images, keyed by catalog category id. */
  categoryImages: Record<string, string>;
  /** Provider portraits, keyed by provider id. */
  providerPortraits: Record<string, string>;
};

export type Marketing = {
  nav: MarketingNavItem[];
  hero: MarketingHero;
  founder: MarketingFounder;
  trustSignals: string[];
  membershipCallout: MarketingMembershipCallout;
  testimonials: MarketingTestimonials;
  faq: MarketingFaq;
  location: MarketingLocation;
  finalCta: MarketingFinalCta;
  images: MarketingImages;
};

export type PracticeConfig = {
  practice: Practice;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    subdued: string;
  };
  typography: {
    display: string;
    body: string;
  };
  voice: "clinical-warm" | "playful-luxe" | "direct-clinical";
  marketing: Marketing;
};

export const config: PracticeConfig = {
  practice: {
    name: "Sela Aesthetic Studio",
    shortName: "Sela",
    tagline: "Skin you live in.",
    marketingUrl: "https://sela-aesthetic.com",
    wordmark: { primary: "Sela", secondary: "Aesthetic Studio" },
    location: "Destin, FL",
    address: "2114 Scenic Hwy 98\nDestin, FL 32541",
    phone: "(850) 555-0182",
    // Sela is NP-led, no surgeon.
    surgeon: null,
    leadPractitioner: {
      name: "Whitney Cole, NP-C",
      title: "Lead Injector, AAFE-Certified",
    },
    providers: [
      {
        id: "whitney-cole",
        name: "Whitney Cole, NP-C",
        role: "injector",
        title: "Lead Injector",
        bio: "AAFE-certified, eight years in aesthetics. Founded Sela to do Botox and filler the honest way, and to tell you when to do less.",
      },
      {
        id: "becca-maddox",
        name: "Becca Maddox, RN",
        role: "skin-specialist",
        title: "Skin & Facials",
        bio: "Runs the skin side: HydraFacials, peels, microneedling. The reason regulars keep a standing appointment.",
      },
      {
        id: "riley-tan",
        name: "Riley Tan, LE",
        role: "laser-technician",
        title: "Laser & Light",
        bio: "Licensed laser esthetician. Hair removal, IPL, and resurfacing, dialed to your skin and your timeline.",
      },
    ],
  },
  // Documentation only, the runtime source of truth for colors is
  // app/globals.css :root. Keep these in sync with the CSS tokens.
  colors: {
    primary: "#2D4A3E",
    secondary: "#D4836F",
    background: "#F5F0E8",
    text: "#1F2A24",
    subdued: "#636E5F",
  },
  typography: {
    display: "DM Sans",
    body: "Inter",
  },
  voice: "playful-luxe",
  marketing: {
    nav: [
      { label: "Injectables", href: "#injectables" },
      { label: "Skin", href: "#skin" },
      { label: "Laser", href: "#laser" },
      { label: "Membership", href: "#memberships" },
      { label: "Team", href: "#team" },
      { label: "Visit", href: "#visit" },
    ],
    hero: {
      kicker: "Destin med spa",
      // Short headline, no soft break needed.
      headline: "Skin you live in.",
      subhead:
        "Injectables, facials, and laser by injectors who actually listen. Same-week appointments.",
      primaryCta: "Book a time",
      secondaryCta: "See the menu",
    },
    founder: {
      kicker: "From Whitney",
      headline: "I started Sela because I wanted to do this differently.",
      paragraphs: [
        "We see a lot of patients, and I still build every consultation around one question: what do you actually want? High-volume doesn't have to mean rushed. You'll never get a number thrown at you in the first five minutes.",
        "My job is to tell you the truth, even when it costs us a booking. If you don't need filler yet, I'll say so. If Botox alone gets you there, we start there. Good aesthetics is often knowing when to do less.",
        "I'm an AAFE-certified injector with eight years in aesthetics, and I built Sela so the people who treat you have the time to do it well. Come in curious. Leave knowing exactly what's next, and why.",
      ],
    },
    trustSignals: [
      "8 Years Aesthetic Experience",
      "Allergan Top 250 Account",
      "AAFE-Certified Injector",
      "850+ Five-Star Reviews",
    ],
    membershipCallout: {
      kicker: "For regulars",
      headline: "Skin Society membership.",
      body: "One included self-care treatment a month, plus 15-20% off everything else and priority booking. $99/month, cancel anytime.",
      cta: "Join Skin Society",
      benefits: [
        "One treatment a month, on us",
        "15% off injectables",
        "20% off skin services",
        "Priority booking",
      ],
    },
    testimonials: {
      kicker: "From our clients",
      headline: "What clients say.",
      items: [
        {
          quote:
            "I walked in ready to book lip filler. Whitney kindly told me to try Botox first; I trust a place that talks me out of spending money.",
          attribution: "Sarah K.",
          treatment: "Crystal Beach",
        },
        {
          quote:
            "I only do skin (facials, the occasional peel), and I've been coming for two years. My skin has never looked this even.",
          attribution: "Danielle R.",
          treatment: "Holiday Isle",
        },
        {
          quote:
            "I did the math on my Skin Society year and the membership paid for itself twice over. No-brainer if you're a regular.",
          attribution: "Priya M.",
          treatment: "Miramar Beach",
        },
      ],
    },
    faq: {
      kicker: "Questions",
      headline: "Good to know.",
      items: [
        {
          question: "Do I need a consultation before booking Botox?",
          answer:
            "No. Book directly online; we'll review your history when you come in (first-time filler and laser series start with a quick consult, and the booking flow tells you when one's needed).",
        },
        {
          question: "What's your cancellation policy?",
          answer:
            "Reschedule or cancel up to 24 hours ahead and your $50 hold is fully refunded. Inside 24 hours the hold covers the reserved time.",
        },
        {
          question: "How does the Skin Society membership work?",
          answer:
            "$99 a month covers one included treatment (HydraFacial, light peel, dermaplaning, or LED), plus 15% off injectables and 20% off additional skin services. No contract, cancel anytime.",
        },
        {
          question: "Do you offer payment plans?",
          answer:
            "Yes. We work with Cherry for treatments and packages over $500; checking your rate takes two minutes and doesn't affect your credit.",
        },
      ],
    },
    location: {
      kicker: "Visit",
      headline: "2114 Scenic Hwy 98.",
      addressLines: ["2114 Scenic Hwy 98", "Destin, FL 32541"],
      phone: "(850) 555-0182",
      email: "hello@sela-aesthetic.com",
      hours: [
        { day: "Monday – Saturday", time: "9:00 AM – 7:00 PM" },
        { day: "Sunday", time: "Closed" },
      ],
      directionsUrl:
        "https://maps.google.com/?q=2114+Scenic+Hwy+98+Destin+FL+32541",
    },
    finalCta: {
      kicker: "Ready?",
      headline: "Book your first visit.",
      subhead: "Same-week availability. Card on file holds your spot.",
      cta: "Book Now",
    },
    // SELA-NOTE: Phase 2.9 restored the original provider headshots,
    // membership-detail (linen notebook + eucalyptus), and location-exterior
    // (composited SELA storefront) from the live deploy. One slot still
    // needs a manual photo pick:
    //   - heroInterior: needs an actual medspa treatment-room interior
    //     (warm-lit, treatment chair or product display). Current photo is a
    //     hot-stone massage close-up from Phase 2a, wrong vibe per the brief.
    //     User explicitly kept this swap in Phase 2.9; the hero needs its
    //     own pass later.
    // Search Unsplash for: "medical spa interior", "aesthetic clinic room".
    // Drop into public/images/sela/hero-interior.jpg.
    images: {
      heroInterior: "/images/sela/hero-interior.jpg",
      locationExterior: "/images/sela/location-exterior.jpg",
      membershipDetail: "/images/sela/membership-detail.jpg",
      categoryImages: {
        injectables: "/images/sela/cat-injectables.jpg",
        skin: "/images/sela/cat-skin.jpg",
        laser: "/images/sela/cat-laser.jpg",
      },
      providerPortraits: {
        "whitney-cole": "/images/sela/provider-whitney.jpg",
        "becca-maddox": "/images/sela/provider-becca.jpg",
        "riley-tan": "/images/sela/provider-riley.jpg",
      },
    },
  },
};

export const membershipPlan: MembershipPlan = {
  name: "Skin Society",
  monthlyPriceCents: 9900,
  monthlyPriceDisplay: "$99/month",
  perCategoryDiscount: {
    injectables: 0.15,
    skin: 0.2,
    laser: 0.1,
  },
  benefits: [
    "One included treatment per month (Signature HydraFacial, light chemical peel, dermaplaning, or LED light therapy). Rolls over up to 60 days.",
    "15% off injectables.",
    "20% off additional skin services.",
    "Priority booking.",
    "Member events.",
  ],
  joinCta: "Join Skin Society",
};
