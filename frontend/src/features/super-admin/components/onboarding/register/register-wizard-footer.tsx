"use client";

import { cn } from "@/lib/utils";

const outlineActionClass =
  "inline-flex h-10 min-w-[88px] items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-5 text-sm font-medium text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:bg-[#f8fafc] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dbeafe] disabled:cursor-not-allowed disabled:border-[#f1f5f9] disabled:bg-[#f8fafc] disabled:text-[#cbd5e1] disabled:shadow-none disabled:hover:bg-[#f8fafc]";

const primaryActionClass =
  "inline-flex h-10 min-w-[100px] items-center justify-center rounded-lg border border-transparent bg-[#2563eb] px-6 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(37,99,235,0.35)] transition-colors hover:bg-[#1d4ed8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93c5fd] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#2563eb]";

type RegisterWizardFooterProps = {
  draftSavedLabel: string;
  step: number;
  continueLabel: string;
  continuePending: boolean;
  onBack: () => void;
  onContinue: () => void;
};

export function RegisterWizardFooter({
  draftSavedLabel,
  step,
  continueLabel,
  continuePending,
  onBack,
  onContinue,
}: RegisterWizardFooterProps) {
  return (
    <footer className="mt-8 border-t border-[#e8ecf2] pt-5">
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-[#94a3b8] sm:shrink-0">{draftSavedLabel}</p>
        <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
          <button type="button" className={outlineActionClass} onClick={onBack} disabled={step === 1}>
            Back
          </button>
          <button
            type="button"
            className={cn(primaryActionClass, step === 8 && "min-w-[140px]")}
            onClick={onContinue}
            disabled={continuePending}
          >
            {continueLabel}
          </button>
        </div>
      </div>
    </footer>
  );
}