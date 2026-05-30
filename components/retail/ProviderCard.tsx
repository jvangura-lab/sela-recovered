import Link from "next/link";
import Image from "next/image";
import type { Provider } from "@/lib/config";

type ProviderCardProps = {
  provider: Provider;
  portrait?: string;
};

/** First name from "Whitney Cole, NP-C" → "Whitney". */
function firstName(name: string): string {
  return name.split(/[\s,]+/)[0] ?? name;
}

/**
 * Sela's retail-warm provider card. Documentary 3:4 portrait that scales
 * gently inside its container on hover; name, title, one-line bio, and a
 * book-with-this-person secondary link. Sela-specific (not shared with Lumera).
 */
export function ProviderCard({ provider, portrait }: ProviderCardProps) {
  return (
    <div
      className="
        group flex h-full flex-col overflow-hidden rounded-[12px]
        border border-warm-border bg-surface
      "
    >
      {portrait ? (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[12px]">
          <Image
            src={portrait}
            alt={`${provider.name}, ${provider.title}`}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="
              motion-zoom object-cover
              transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
              group-hover:scale-[1.03]
            "
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-sans text-[18px] font-semibold leading-snug text-text">
          {provider.name}
        </h3>
        <p className="mt-1 font-sans text-[13px] text-subdued">
          {provider.title}
        </p>
        <p className="mt-3 font-sans text-[14px] leading-relaxed text-subdued">
          {provider.bio}
        </p>
        <Link
          href="/book"
          className="
            motion-tactile group/link mt-5 inline-flex items-center gap-1.5 self-start
            font-sans text-[14px] font-medium text-coral-deep
            transition-colors duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40
            focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[4px]
          "
        >
          Book with {firstName(provider.name)}
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="motion-arrow transition-transform duration-200 ease-out group-hover/link:translate-x-1"
            aria-hidden
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
