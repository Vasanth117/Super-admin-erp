"use client";

import { Mail, X } from "lucide-react";

type Props = {
  open: boolean;
  pending: boolean;
  invoiceNumber: string;
  billingEmail: string | null | undefined;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function BillingResendModal({
  open,
  pending,
  invoiceNumber,
  billingEmail,
  error,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

  const emailLabel = billingEmail?.trim() || "the billing email on file";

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
        aria-labelledby="resend-invoice-title"
        className="relative w-full max-w-[480px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#2563eb]">
              <Mail className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="resend-invoice-title" className="text-[17px] font-semibold text-[#0f172a]">
                Resend invoice email?
              </h2>
              <p className="mt-1 text-sm text-[#64748b]">{invoiceNumber}</p>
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
          <p>
            We will send this tax invoice PDF and payment details to{" "}
            <strong className="font-medium text-[#334155]">{emailLabel}</strong>. The college accounts
            contact can use it for reconciliation and payment.
          </p>
          {!billingEmail?.trim() ? (
            <p className="mt-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-xs text-[#92400e]">
              No billing email is stored on this college record. The message may only reach contacts configured
              elsewhere.
            </p>
          ) : null}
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
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send email"}
          </button>
        </div>
      </div>
    </div>
  );
}