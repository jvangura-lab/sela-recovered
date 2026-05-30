import Image from "next/image";
import { config } from "@/lib/config";
import { MembershipPanelCtas } from "@/components/retail/MembershipPanelCtas";

const CHECK = (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/**
 * Skin Society membership. Blush-porcelain card with a warm hover gradient
 * (blush → faint coral-tint, bottom-right), coral CTA pill, sage check
 * indicators, and the membership still-life image. Copy preserved from config.
 */
export function MembershipPanel() {
  const m = config.marketing.membershipCallout;
  const img = config.marketing.images.membershipDetail;

  return (
    // SELA-NOTE: Phase 2.5b — removed the outer rounded border so the panel
    // reads as a content section, not a floating card. Image edge-bleeds to
    // the right viewport edge on desktop (the only rounded corners are on the
    // text-facing inner edge). Alt text updated to match the current photo.
    <section id="memberships" className="w-full scroll-mt-[120px] py-10 md:py-14">
      <div className="mx-auto max-w-[1280px]">
        <div className="sela-membership group grid grid-cols-1 overflow-hidden md:grid-cols-[1.3fr_1fr]">
          <div className="order-2 px-6 md:order-1 md:px-12 py-10 md:py-12">
            <p className="font-sans text-[12px] uppercase tracking-[0.22em] text-subdued">
              Standing appointment
            </p>
            <h2 className="mt-3 font-display text-[28px] md:text-[40px] font-semibold leading-[1.06] tracking-[-0.02em] text-text">
              {m.headline}
            </h2>
            <p className="mt-4 max-w-[48ch] font-sans text-[16px] leading-relaxed text-subdued">
              {m.body}
            </p>

            <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {m.benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span
                    className="
                      flex size-6 shrink-0 items-center justify-center rounded-full
                      bg-[color:color-mix(in_srgb,var(--color-sage)_16%,var(--color-background))]
                      text-secondary
                    "
                    aria-hidden
                  >
                    {CHECK}
                  </span>
                  <span className="font-sans text-[15px] text-text">{benefit}</span>
                </li>
              ))}
            </ul>

            <MembershipPanelCtas joinLabel={m.cta} />
          </div>

          <div className="relative order-1 min-h-[260px] md:order-2 md:min-h-[480px] md:rounded-l-[12px] overflow-hidden">
            <Image
              src={img}
              alt="A linen membership notebook and eucalyptus sprig at Sela"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
