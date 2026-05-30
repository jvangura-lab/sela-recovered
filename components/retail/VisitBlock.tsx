import Image from "next/image";
import { config } from "@/lib/config";

/**
 * Visit / hours / location. Warm exterior image + Destin address, hours in
 * DM Mono, tap-to-call phone, and a directions link.
 */
export function VisitBlock() {
  const loc = config.marketing.location;
  const img = config.marketing.images.locationExterior;

  return (
    // SELA-NOTE: Phase 2.5b — image edge-bleeds to the left viewport edge on
    // desktop (no left border-radius, no warm border). Same cinematic feel as
    // the hero. Text column stays inside a constrained content max-width.
    <section id="visit" className="w-full scroll-mt-[120px] py-10 md:py-14 border-t border-warm-border">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:rounded-r-[12px]">
          <Image
            src={img}
            alt={`The Sela Aesthetic Studio in ${config.practice.location}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="px-6 md:px-0 md:pr-10">
          <p className="font-sans text-[12px] uppercase tracking-[0.22em] text-subdued">
            {loc.kicker}
          </p>
          <h2 className="mt-3 font-display text-[28px] md:text-[40px] font-semibold leading-[1.06] tracking-[-0.02em] text-text">
            {loc.headline}
          </h2>
          <address className="mt-5 not-italic font-sans text-[16px] leading-relaxed text-subdued">
            {loc.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <div className="mt-4 font-sans text-[16px]">
            <a
              href={`tel:+1${loc.phone.replace(/\D/g, "")}`}
              className="block text-text transition-colors hover:text-coral-deep"
            >
              {loc.phone}
            </a>
            <a
              href={`mailto:${loc.email}`}
              className="block text-text transition-colors hover:text-coral-deep"
            >
              {loc.email}
            </a>
          </div>
          <dl className="mt-6 max-w-[340px]">
            {loc.hours.map((h) => (
              <div
                key={h.day}
                className="flex justify-between gap-6 border-b border-warm-border py-2 last:border-0"
              >
                <dt className="font-sans text-[15px] text-subdued">{h.day}</dt>
                <dd className="font-mono text-[14px] text-text">{h.time}</dd>
              </div>
            ))}
          </dl>
          <a
            href={loc.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="
              motion-tactile group mt-7 inline-flex items-center gap-1.5
              font-sans text-[14px] font-medium text-coral-deep
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
              focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[4px]
            "
          >
            Get directions
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="motion-arrow transition-transform duration-200 ease-out group-hover:translate-x-1"
              aria-hidden
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
