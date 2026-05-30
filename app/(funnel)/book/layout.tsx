"use client";

import { usePathname } from "next/navigation";
import { StepIndicator, type Step } from "@/components/lane/StepIndicator";
import { MembershipUpsellBar } from "@/components/lane/MembershipUpsellBar";

const BOOK_STEPS: Step[] = [
  { id: "category", label: "Service" },
  { id: "time", label: "Time" },
  { id: "details", label: "Confirm" },
  { id: "done", label: "Done" },
];

function getCurrentStepId(pathname: string): string {
  if (pathname.startsWith("/book/confirmation")) return "done";
  if (pathname.startsWith("/book/details")) return "details";
  if (pathname.startsWith("/book/time")) return "time";
  // /book and /book/[cat]/services both belong to the Service step
  return "category";
}

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentStepId = getCurrentStepId(pathname);
  const onConfirmation = currentStepId === "done";

  return (
    <div className="flex-1 flex flex-col">
      {/* Step indicator, hidden on the confirmation screen so the success moment
          gets the whole frame. */}
      {!onConfirmation ? (
        <div className="w-full border-b border-subdued/15 bg-background/80 backdrop-blur-sm">
          <div className="mx-auto max-w-[860px] px-6 md:px-8 py-4 md:py-5">
            <StepIndicator
              steps={BOOK_STEPS}
              currentStepId={currentStepId}
              variant="retail"
            />
          </div>
        </div>
      ) : null}

      <div className="flex-1 flex flex-col">{children}</div>
      <MembershipUpsellBar />
    </div>
  );
}
