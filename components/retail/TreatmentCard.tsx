"use client";

import { useRouter } from "next/navigation";
import { setBookState } from "@/lib/state";
import type { Service } from "@/lib/catalog";

// SELA-NOTE: Prices stripped from the home-page menu (Phase 3b). They only
// appear at the booking confirmation step. Card shows name, description,
// duration, and a Book CTA.
type TreatmentCardProps = {
  service: Service;
  categoryId: string;
};

/**
 * Retail service-menu card. The whole card is a tap target: tapping seeds
 * the booking state with this service and jumps straight to the time picker.
 * Mirrors the state shape set by the lane's own service picker
 * (app/(funnel)/book/[categoryId]/services), so the time page renders its
 * summary identically.
 */
export function TreatmentCard({ service, categoryId }: TreatmentCardProps) {
  const router = useRouter();

  function book() {
    setBookState({
      categoryId,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.priceFrom,
      serviceDuration: service.durationMinutes,
    });
    router.push("/book/time");
  }

  return (
    <button
      type="button"
      onClick={book}
      aria-label={`Book ${service.name}`}
      className="
        motion-tactile group flex h-full w-full flex-col rounded-[12px]
        border border-warm-border bg-surface p-5 text-left
        transition-[transform,box-shadow,border-color] duration-200 ease-out
        hover:-translate-y-0.5 hover:border-primary/40
        hover:shadow-[0_4px_12px_rgba(31,36,34,0.08)]
        active:scale-[0.98]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
        focus-visible:ring-offset-2 focus-visible:ring-offset-background
      "
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h4 className="font-sans text-[18px] font-medium leading-snug text-text">
            {service.name}
          </h4>
          <p className="mt-1.5 font-sans text-[14px] leading-snug text-subdued">
            {service.description}
          </p>
        </div>
        <p className="shrink-0 font-mono text-[12px] leading-none text-subdued">
          {service.durationMinutes} min
        </p>
      </div>

      <span
        className="
          mt-5 inline-flex items-center gap-1.5
          font-sans text-[14px] font-medium text-coral-deep
        "
      >
        Book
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
      </span>
    </button>
  );
}
