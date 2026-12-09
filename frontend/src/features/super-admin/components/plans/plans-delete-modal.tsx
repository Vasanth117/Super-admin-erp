"use client";

import { Trash2, X } from "lucide-react";

type Props = {
  open: boolean;
  pending: boolean;
  planName: string;
  planCode: string;
  subscriberCount: number;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function PlansDeleteModal({
  open,
  pending,
  planName,
  planCode,
  subscriberCount,
  error,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

  const hasSubscribers = subscriberCount > 0;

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
        aria-labelledby="delete-plan-title"
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
              <Trash2 className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="delete-plan-title" className="text-[17px] font-semibold text-[#0f172a]">
                {hasSubscribers ? "Retire this plan?" : "Delete this plan?"}
              </h2>
              <p className="mt-1 text-sm text-[#64748b]">
                <span className="font-medium text-[#334155]">{planName}</span>{" "}
                <span className="font-mono text-xs text-[#64748b]">({planCode})</span>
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
          {hasSubscribers ? (
            <p>
              This plan has <strong>{subscriberCount}</strong> active or trial subscriber
              {subscriberCount === 1 ? "" : "s"}. It will be removed from the catalog and hidden from new sign-ups.
              Existing colleges keep their subscription until renewal.
            </p>
          ) : (
            <p>
              This permanently removes the plan, its entitlements, and version history. This cannot be undone. Colleges
              are not using this plan.
            </p>
          )}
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
            {pending ? "Removing…" : hasSubscribers ? "Retire plan" : "Delete plan"}
          </button>
        </div>
      </div>
    </div>
  );
}