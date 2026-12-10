"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";

type Props = {
  open: boolean;
  title: string;
  message: string;
  tone: "success" | "error";
  onClose: () => void;
};

export function BillingFeedbackModal({ open, title, message, tone, onClose }: Props) {
  if (!open) return null;

  const icon =
    tone === "success" ? (
      <CheckCircle2 className="size-5 text-[#16a34a]" aria-hidden />
    ) : (
      <XCircle className="size-5 text-[#dc2626]" aria-hidden />
    );
  const iconWrapClass =
    tone === "success"
      ? "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f0fdf4]"
      : "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="billing-feedback-title"
        className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className={iconWrapClass}>{icon}</span>
            <h2 id="billing-feedback-title" className="text-[17px] font-semibold text-[#0f172a]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <p className="px-6 py-4 text-sm leading-relaxed text-[#475569]">{message}</p>
        <div className="border-t border-[#f1f5f9] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#2563eb] text-sm font-semibold text-white hover:bg-[#1d4ed8] sm:ml-auto sm:w-auto sm:px-6"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}