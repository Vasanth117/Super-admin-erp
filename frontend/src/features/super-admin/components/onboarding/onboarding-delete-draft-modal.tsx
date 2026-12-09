"use client";

import { Trash2, X } from "lucide-react";

type Props = {
  open: boolean;
  pending: boolean;
  collegeName: string;
  collegeCode: string;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function OnboardingDeleteDraftModal({
  open,
  pending,
  collegeName,
  collegeCode,
  error,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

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
        aria-labelledby="delete-draft-title"
        className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
              <Trash2 className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="delete-draft-title" className="text-[17px] font-semibold text-[#0f172a]">
                Remove saved draft?
              </h2>
              <p className="mt-1 text-sm text-[#64748b]">
                <span className="font-medium text-[#334155]">{collegeName}</span>
                {collegeCode ? (
                  <>
                    {" "}
                    <span className="font-mono text-xs text-[#64748b]">({collegeCode})</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={pending}
            className="inline-flex size-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="px-6 py-4 text-sm leading-relaxed text-[#475569]">
          This only deletes the saved registration wizard data. It does not remove a college that has already been
          provisioned.
          {error ? <p className="mt-3 text-sm font-medium text-[#dc2626]">{error}</p> : null}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#dc2626] px-5 text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
          >
            {pending ? "Removing…" : "Remove draft"}
          </button>
        </div>
      </div>
    </div>
  );
}