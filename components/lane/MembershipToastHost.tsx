"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Lightweight global toast host, listens for a "sela:toast" CustomEvent
 * carrying { message: string } and slides a top-center pill into view for
 * 3 seconds, then fades it out. Multiple toasts replace one another.
 */
export function MembershipToastHost() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    function onToast(e: Event) {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      if (!detail?.message) return;
      setMessage(detail.message);
      if (hideTimer) clearTimeout(hideTimer);
      if (clearTimer) clearTimeout(clearTimer);
      hideTimer = setTimeout(() => setMessage(null), 3000);
    }

    window.addEventListener("sela:toast", onToast as EventListener);
    return () => {
      window.removeEventListener("sela:toast", onToast as EventListener);
      if (hideTimer) clearTimeout(hideTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center"
    >
      <div
        className={cn(
          "rounded-full border border-warm-border bg-text px-5 py-2.5",
          "shadow-[0_8px_24px_rgba(31,36,34,0.18)]",
          "transition-all duration-300 ease-out",
          message
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <p className="font-sans text-[13px] font-medium text-background">
          {message ?? " "}
        </p>
      </div>
    </div>
  );
}
