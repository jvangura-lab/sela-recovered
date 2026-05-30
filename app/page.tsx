import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ThinHeroStrip } from "@/components/retail/ThinHeroStrip";
import { PriceMenu } from "@/components/retail/PriceMenu";
import { MembershipPanel } from "@/components/retail/MembershipPanel";
import { ProviderCard } from "@/components/retail/ProviderCard";
import { TestimonialCard } from "@/components/retail/TestimonialCard";
import { VisitBlock } from "@/components/retail/VisitBlock";
import { FaqAccordion } from "@/components/retail/FaqAccordion";
import { MobileBookBar } from "@/components/retail/MobileBookBar";
import { DemoMemberInit } from "@/components/lane/DemoMemberInit";
import { config } from "@/lib/config";

export default function MarketingHomePage() {
  const m = config.marketing;
  const providers = config.practice.providers;
  const portraits = m.images.providerPortraits;

  return (
    <>
      <DemoMemberInit />
      <MarketingHeader />
      {/* pb on mobile clears the fixed MobileBookBar; none on lg. */}
      <main id="main-content" className="pb-[88px] lg:pb-0">
        <ThinHeroStrip />

        <PriceMenu />

        <MembershipPanel />

        {/* Team, three providers, the ones who treat you */}
        <section
          id="team"
          className="w-full scroll-mt-[120px] border-t border-warm-border px-6 md:px-10 py-10 md:py-14"
        >
          <div className="mx-auto max-w-[1120px]">
            <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-subdued">
              Who you&rsquo;ll see
            </p>
            <h2 className="mt-3 max-w-[20ch] font-display text-[26px] md:text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-text">
              The people who treat you.
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {providers.map((p) => (
                <ProviderCard key={p.id} provider={p} portrait={portraits[p.id]} />
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="w-full border-t border-warm-border px-6 md:px-10 py-10 md:py-14">
          <div className="mx-auto max-w-[1120px]">
            <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-subdued">
              What regulars say
            </p>
            <h2 className="mt-3 font-display text-[26px] md:text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-text">
              {m.testimonials.headline}
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {m.testimonials.items.map((t) => (
                <TestimonialCard key={t.attribution} item={t} />
              ))}
            </div>
          </div>
        </section>

        <VisitBlock />

        {/* FAQ */}
        <section
          id="faq"
          className="w-full border-t border-warm-border px-6 md:px-10 py-10 md:py-14"
        >
          <div className="mx-auto max-w-[760px]">
            <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-subdued">
              {m.faq.kicker}
            </p>
            <h2 className="mt-3 mb-8 font-display text-[26px] md:text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-text">
              {m.faq.headline}
            </h2>
            <FaqAccordion items={m.faq.items} />
          </div>
        </section>
      </main>
      <MarketingFooter />
      <MobileBookBar />
    </>
  );
}
