"use client";

import { AlertCircle, ArrowRight, X } from "lucide-react";

import type { WizardValidationResult } from "@/features/super-admin/components/onboarding/register/register-wizard-validation";

type Props = {
  open: boolean;
  issue: WizardValidationResult | null;
  onClose: () => void;
  onGoToStep: (stepNumber: number) => void;
};

export function RegisterProvisionIssueModal({ open, issue, onClose, onGoToStep }: Props) {
  if (!open || !issue) return null;

  const stepNumber = issue.stepNumber ?? 1;
  const stepLabel = issue.stepLabel ?? "Institution";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="provision-issue-title"
        className="relative flex max-h-[min(90vh,640px)] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-[#fecaca] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.2)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#fee2e2] bg-[#fef2f2] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#dc2626] shadow-sm">
              <AlertCircle className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="provision-issue-title" className="text-[17px] font-semibold leading-snug text-[#991b1b]">
                {issue.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b91c1c]">{issue.summary}</p>
            </div>
          </div>
          <button
            type="button"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#991b1b] hover:bg-white/80"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">What to fix</p>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm leading-relaxed text-[#334155]">
            {issue.items.map((item, index) => (
              <li key={`issue-${index}`}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#475569]">
            You will be taken to step {stepNumber}: <span className="font-semibold text-[#0f172a]">{stepLabel}</span>
            . Fields with errors are highlighted in red on that step.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
          >
            Stay on Review
          </button>
          <button
            type="button"
            onClick={() => onGoToStep(stepNumber)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            Go to {stepLabel}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}