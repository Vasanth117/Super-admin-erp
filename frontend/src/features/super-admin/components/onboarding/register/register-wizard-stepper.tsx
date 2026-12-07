"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export const REGISTER_STEPS = [
  { key: "institution", label: "Institution" },
  { key: "contacts", label: "Contacts" },
  { key: "plan", label: "Plan" },
  { key: "modules", label: "Modules" },
  { key: "domain_branding", label: "Domain & Branding" },
  { key: "admin_account", label: "Admin Account" },
  { key: "data_import", label: "Data Import" },
  { key: "review", label: "Review" },
] as const;

export function RegisterWizardStepper({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Registration progress" className="-mx-1 overflow-x-auto px-1 pb-2">
      <ol className="flex min-w-[800px] items-start">
        {REGISTER_STEPS.map((step, index) => {
          const n = index + 1;
          const done = n < currentStep;
          const active = n === currentStep;
          const lineDone = n < currentStep;

          return (
            <li key={step.key} className="flex min-w-0 flex-1 flex-col items-center">
              <div className="flex w-full items-center">
                <div
                  className={cn(
                    "h-px flex-1",
                    index === 0 ? "bg-transparent" : lineDone || active ? "bg-[#2563eb]" : "bg-[#e2e8f0]",
                  )}
                />
                <span
                  className={cn(
                    "relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    done && "bg-[#2563eb] text-white",
                    active && "bg-[#2563eb] text-white shadow-[0_0_0_4px_rgba(219,234,254,1)]",
                    !done && !active && "border border-[#e2e8f0] bg-white text-[#94a3b8]",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={2.25} aria-hidden /> : n}
                </span>
                <div
                  className={cn(
                    "h-px flex-1",
                    index === REGISTER_STEPS.length - 1
                      ? "bg-transparent"
                      : done
                        ? "bg-[#2563eb]"
                        : "bg-[#e2e8f0]",
                  )}
                />
              </div>
              <span
                className={cn(
                  "mt-2 max-w-[92px] text-center text-[11px] font-medium leading-tight",
                  active ? "text-[#0f172a]" : done ? "text-[#475569]" : "text-[#94a3b8]",
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}