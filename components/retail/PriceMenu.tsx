import Image from "next/image";
import { SERVICE_CATEGORIES } from "@/lib/catalog";
import { config } from "@/lib/config";
import { TreatmentCard } from "@/components/retail/TreatmentCard";
import { CategoryAnchor, type AnchorItem } from "@/components/retail/CategoryAnchor";

/**
 * The PriceMenu IS the homepage. Every priced service in the catalog renders
 * here, grouped by category, each card one tap from the calendar. A sticky
 * CategoryAnchor lets the visitor jump between Injectables / Skin / Laser.
 */
export function PriceMenu() {
  const categoryImages = config.marketing.images.categoryImages;
  const anchors: AnchorItem[] = SERVICE_CATEGORIES.map((c) => ({
    id: c.id,
    label: c.name,
    count: c.services.length,
  }));

  return (
    <section id="menu" className="w-full px-6 md:px-10 py-10 md:py-14">
      <div className="mx-auto max-w-[1120px]">
        <p className="font-mono text-[12px] uppercase tracking-[0.22em] text-subdued">
          On the menu
        </p>
        <h2 className="mt-3 max-w-[20ch] font-display text-[28px] md:text-[36px] font-semibold leading-[1.08] tracking-[-0.02em] text-text">
          Every treatment, right here.
        </h2>
        <p className="mt-3 max-w-[52ch] font-sans text-[16px] leading-relaxed text-subdued">
          Tap any treatment to grab the next open time.
        </p>

        <CategoryAnchor items={anchors} />

        <div className="flex flex-col gap-14 md:gap-20">
          {SERVICE_CATEGORIES.map((cat) => (
            <div key={cat.id} id={cat.id} className="scroll-mt-[140px]">
              <div className="flex items-center gap-4 md:gap-5">
                {categoryImages[cat.id] ? (
                  <div className="relative hidden h-[72px] w-[96px] shrink-0 overflow-hidden rounded-[8px] border border-warm-border sm:block">
                    <Image
                      src={categoryImages[cat.id]}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-display text-[22px] md:text-[28px] font-semibold tracking-[-0.02em] text-text">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-[12px] text-subdued">
                      {cat.services.length} services
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[60ch] font-sans text-[14px] leading-snug text-subdued">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cat.services.map((service) => (
                  <TreatmentCard
                    key={service.id}
                    service={service}
                    categoryId={cat.id}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
