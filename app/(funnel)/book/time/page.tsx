"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { BookingSummary } from "@/components/lane/BookingSummary";
import { getBookState, setBookState } from "@/lib/state";
import { PROVIDERS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  initial: {},
  enter: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const item: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },
};

// Build 14 consecutive days starting today.
function buildDays(): Date[] {
  const days: Date[] = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  for (let i = 0; i < 14; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

// 9:00 AM to 6:00 PM, 30-min increments. 18 slots per day.
function buildSlotLabels(): string[] {
  const labels: string[] = [];
  for (let hour = 9; hour < 18; hour++) {
    for (const min of [0, 30]) {
      const h12 = ((hour + 11) % 12) + 1;
      const ampm = hour < 12 ? "AM" : "PM";
      labels.push(`${h12}:${min === 0 ? "00" : "30"} ${ampm}`);
    }
  }
  return labels;
}

// Deterministic pseudo-random based on date + slot index. Stable across renders.
function isSlotUnavailable(dateKey: string, slotIdx: number): boolean {
  let h = 0;
  const s = `${dateKey}|${slotIdx}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  // Mark ~30% as unavailable.
  return (Math.abs(h) % 100) < 30;
}

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatDayLabel(d: Date): { weekday: string; day: string } {
  const weekday = d.toLocaleDateString(undefined, { weekday: "short" });
  const day = d.getDate().toString();
  return { weekday, day };
}

function formatLongDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function TimePage() {
  const router = useRouter();
  const reduce = useReducedMotion();

  // Hydration guard, read state only on the client.
  const [hydrated, setHydrated] = useState(false);
  const [serviceName, setServiceName] = useState("");
  const [serviceDuration, setServiceDuration] = useState(0);

  useEffect(() => {
    const s = getBookState();
    if (!s.serviceId) {
      router.replace("/book");
      return;
    }
    setServiceName(s.serviceName ?? "");
    setServiceDuration(s.serviceDuration ?? 0);
    setHydrated(true);
  }, [router]);

  const days = useMemo(buildDays, []);
  const slotLabels = useMemo(buildSlotLabels, []);

  const [providerId, setProviderId] = useState<string>("any");
  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    toDateKey(days[0]),
  );
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);

  const selectedDate = days.find((d) => toDateKey(d) === selectedDateKey) ?? days[0];

  // SELA-NOTE: Unavailable slots are filtered out entirely (was strikethrough).
  // Real time pickers hide what's gone; strikethrough is visual noise.
  const availableSlots = useMemo(
    () =>
      slotLabels
        .map((label, idx) => ({ label, idx }))
        .filter(({ idx }) => !isSlotUnavailable(selectedDateKey, idx)),
    [slotLabels, selectedDateKey],
  );

  function handleContinue() {
    if (selectedSlotIdx === null) return;
    setBookState({
      providerId,
      appointmentDate: selectedDateKey,
      appointmentTime: slotLabels[selectedSlotIdx],
    });
    router.push("/book/details");
  }

  if (!hydrated) return null;

  return (
    <section className="flex-1 flex flex-col px-6 md:px-8 py-6 md:py-10">
      <motion.div
        variants={reduce ? undefined : container}
        initial="initial"
        animate="enter"
        className="w-full max-w-[760px] mx-auto"
      >
        <motion.div variants={reduce ? undefined : item}>
          <BookingSummary
            items={[
              {
                label: "Service",
                value: `${serviceName} · ${serviceDuration} min`,
                editHref: "/book",
              },
            ]}
          />
        </motion.div>

        <motion.div
          variants={reduce ? undefined : item}
          className="mt-6 md:mt-8"
        >
          <h1 className="font-display font-semibold text-text text-[2rem] md:text-[2.5rem] leading-[1.1] tracking-[-0.02em]">
            Pick a time.
          </h1>
        </motion.div>

        {/* Provider pills */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-6 md:mt-8"
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-subdued mb-3">
            Provider
          </p>
          <div className="flex flex-wrap gap-2">
            {PROVIDERS.map((p) => {
              const active = providerId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProviderId(p.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-small transition-all duration-200",
                    "border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    active
                      ? "bg-primary text-background border-primary"
                      : "bg-surface text-text border-subdued/25 hover:border-subdued/45",
                  )}
                  aria-pressed={active}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Calendar, 14 days split into This week / Next week */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-6 md:mt-8"
        >
          {(["This week", "Next week"] as const).map((label, weekIdx) => {
            const weekDays = days.slice(weekIdx * 7, weekIdx * 7 + 7);
            return (
              <div key={label} className={weekIdx === 0 ? "" : "mt-5 md:mt-6"}>
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-subdued mb-3">
                  {label}
                </p>
                <div
                  className="
                    flex md:grid md:grid-cols-7 gap-2 md:gap-2.5
                    overflow-x-auto md:overflow-visible
                    pb-2 md:pb-0
                    -mx-6 md:mx-0 px-6 md:px-0
                    scroll-px-6
                  "
                >
                  {weekDays.map((d) => {
                    const key = toDateKey(d);
                    const { weekday, day } = formatDayLabel(d);
                    const active = key === selectedDateKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSelectedDateKey(key);
                          setSelectedSlotIdx(null);
                        }}
                        className={cn(
                          "shrink-0 w-16 md:w-auto rounded-xl py-3",
                          "flex flex-col items-center justify-center",
                          "border transition-all duration-200",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                          active
                            ? "bg-primary text-background border-primary"
                            : "bg-surface text-text border-subdued/20 hover:border-subdued/40",
                        )}
                        aria-pressed={active}
                      >
                        <span
                          className={cn(
                            "font-sans text-[10px] uppercase tracking-[0.15em]",
                            active ? "text-background/80" : "text-subdued",
                          )}
                        >
                          {weekday}
                        </span>
                        <span className="font-display text-[1.5rem] leading-none mt-1">
                          {day}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Time slots */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-6 md:mt-8"
        >
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-subdued mb-3">
            {formatLongDate(selectedDate)}
          </p>
          {availableSlots.length === 0 ? (
            <p className="text-small text-subdued">
              No openings this day. Try another date.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 md:gap-2.5">
              {availableSlots.map(({ label, idx }) => {
                const active = selectedSlotIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSlotIdx(idx)}
                    className={cn(
                      "h-12 md:h-12 rounded-lg text-small font-sans",
                      "border transition-all duration-200",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                      active
                        ? "bg-primary text-background border-primary"
                        : "bg-surface text-text border-subdued/25 hover:border-subdued/45",
                    )}
                    aria-pressed={active}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Continue CTA */}
        <motion.div
          variants={reduce ? undefined : item}
          className="mt-8 md:mt-10 flex justify-center"
        >
          <Button
            type="button"
            onClick={handleContinue}
            disabled={selectedSlotIdx === null}
            className="min-w-[260px] h-12 px-6 text-body"
          >
            {selectedSlotIdx !== null
              ? `Continue · ${slotLabels[selectedSlotIdx]}`
              : "Select a time to continue"}
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
