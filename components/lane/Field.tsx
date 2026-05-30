"use client";

import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  helper?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  className?: string;
  /** Render a multi-line textarea instead of an input. */
  multiline?: boolean;
  rows?: number;
};

export function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  error,
  helper,
  placeholder,
  autoComplete,
  inputMode,
  className,
  multiline,
  rows = 3,
}: FieldProps) {
  const baseClasses = cn(
    "w-full rounded-[6px] px-3.5 text-body bg-surface text-text",
    "border-[0.8px] transition-colors",
    "placeholder:text-subdued/60",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25",
    error
      ? "border-red-600 focus-visible:ring-red-500/30"
      : "border-warm-border focus:border-primary",
  );

  return (
    <div className={cn("flex flex-col", className)} data-field={id}>
      <label
        htmlFor={id}
        className="font-sans text-[10px] uppercase tracking-[0.18em] text-subdued mb-1.5"
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          aria-invalid={error ? true : undefined}
          className={cn(baseClasses, "py-3 leading-snug resize-y")}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={error ? true : undefined}
          className={cn(baseClasses, "h-12")}
        />
      )}
      {error ? (
        <p className="mt-1.5 text-caption text-red-700">{error}</p>
      ) : helper ? (
        <p className="mt-1.5 text-caption text-subdued">{helper}</p>
      ) : null}
    </div>
  );
}
