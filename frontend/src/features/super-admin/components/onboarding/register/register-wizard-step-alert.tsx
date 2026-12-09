"use client";

import { AlertCircle } from "lucide-react";

import type { WizardValidationResult } from "@/features/super-admin/components/onboarding/register/register-wizard-validation";

export function RegisterWizardStepAlert({ validation }: { validation: WizardValidationResult }) {
  return (
    <div
      role="alert"
      className="mt-6 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[#991b1b]"
    >
      <div className="flex gap-2.5">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-semibold leading-snug">{validation.title}</p>
          <p className="text-sm leading-relaxed text-[#b91c1c]">{validation.summary}</p>
          <ul className="list-inside list-disc space-y-0.5 text-sm leading-relaxed">
            {validation.items.map((item, index) => (
              <li key={`validation-item-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function RegisterWizardApiErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mt-6 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]"
    >
      <div className="flex gap-2.5">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{message}</span>
      </div>
    </div>
  );
}