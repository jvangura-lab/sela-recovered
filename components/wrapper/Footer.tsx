import { config } from "@/lib/config";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="
        w-full mt-auto
        border-t border-subdued/20
        px-6 md:px-10 py-8 md:py-10
        text-subdued
      "
    >
      <div className="mx-auto max-w-6xl flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-h2 text-text/80 leading-none">
            {config.practice.name}
          </span>
          <span className="text-small">{config.practice.tagline}</span>
        </div>

        <nav
          aria-label="Legal"
          className="flex flex-wrap gap-x-6 gap-y-2 text-small"
        >
          <a href="#" className="hover:text-text transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-text transition-colors">
            Terms of Service
          </a>
          <a href="#" className="hover:text-text transition-colors">
            HIPAA Notice
          </a>
        </nav>
      </div>

      <p className="mx-auto max-w-6xl mt-6 text-caption text-subdued/80">
        &copy; {year} {config.practice.name}. All rights reserved.
      </p>
    </footer>
  );
}
