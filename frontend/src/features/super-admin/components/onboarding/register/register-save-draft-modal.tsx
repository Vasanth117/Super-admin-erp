"use client";

import { ArrowLeft, ChevronRight, FileStack, X } from "lucide-react";

type RegisterSaveDraftModalProps = {
  open: boolean;
  pending: boolean;
  collegeName?: string | null;
  error?: string | null;
  onClose: () => void;
  onContinue: () => void;
  onBackToOnboarding: () => void;
};

export function RegisterSaveDraftModal({
  open,
  pending,
  collegeName,
  error,
  onClose,
  onContinue,
  onBackToOnboarding,
}: RegisterSaveDraftModalProps) {
  if (!open) return null;

  const label = collegeName?.trim() ? collegeName.trim() : "This college";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        disabled={pending}
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-draft-title"
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
              <FileStack className="size-5" strokeWidth={2} aria-hidden />
            </span>
            <div className="min-w-0 pt-0.5">
              <h2 id="save-draft-title" className="text-[17px] font-semibold leading-snug text-[#0f172a]">
                Save registration draft?
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#64748b]">
                Pick what happens after your latest step is saved.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#94a3b8] transition-colors hover:bg-[#f8fafc] hover:text-[#475569] disabled:opacity-50"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#3b82f6]">Draft for</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-[#1e3a8a]">{label}</p>
          </div>

          <p className="text-sm leading-relaxed text-[#64748b]">
            Registration progress is stored securely. You can reopen this draft from the onboarding pipeline
            anytime.
          </p>

          {error ? (
            <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-sm text-[#991b1b]">
              {error}
            </p>
          ) : null}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={pending}
              onClick={onContinue}
              className="group flex w-full items-center gap-3 rounded-xl border border-[#2563eb] bg-[#2563eb] p-4 text-left text-white shadow-[0_1px_2px_rgba(37,99,235,0.35)] transition-colors hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <ChevronRight className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {pending ? "Saving draft…" : "Save and continue registration"}
                </span>
                <span className="mt-0.5 block text-xs font-normal text-blue-100">
                  Stay on this step and keep building the college profile.
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={onBackToOnboarding}
              className="group flex w-full items-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-4 text-left transition-colors hover:border-[#cbd5e1] hover:bg-[#f8fafc] disabled:opacity-60"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-[#475569]">
                <ArrowLeft className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#0f172a]">
                  {pending ? "Saving draft…" : "Save and return to onboarding"}
                </span>
                <span className="mt-0.5 block text-xs text-[#64748b]">
                  Go back to the pipeline list. Your draft stays available there.
                </span>
              </span>
            </button>
          </div>
        </div>

        <div className="border-t border-[#f1f5f9] bg-[#fafbfc] px-6 py-4">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="w-full rounded-lg border border-transparent py-2 text-sm font-medium text-[#64748b] transition-colors hover:bg-white hover:text-[#334155] disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}