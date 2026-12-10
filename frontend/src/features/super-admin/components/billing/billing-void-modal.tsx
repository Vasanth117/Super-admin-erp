"use client";

import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

const VOID_REASONS = [
  { value: "duplicate_charge", label: "Duplicate charge" },
  { value: "billing_error", label: "Billing error" },
  { value: "customer_request", label: "Customer request" },
  { value: "other", label: "Other" },
] as const;

type Props = {
  open: boolean;
  pending: boolean;
  invoiceNumber: string;
  creditPreview: string;
  error: string | null;
  onClose: () => void;
  onConfirm: (reasonCode: string, reasonDetail: string) => void;
};

export function BillingVoidModal({
  open,
  pending,
  invoiceNumber,
  creditPreview,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [reasonCode, setReasonCode] = useState("duplicate_charge");
  const [reasonDetail, setReasonDetail] = useState("");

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
        className="relative w-full max-w-[480px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
              <AlertTriangle className="size-5" aria-hidden />
            </span>
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Void {invoiceNumber}?</h2>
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
            A voided invoice cannot be reopened. The college will be notified and a credit note will be created for{" "}
            <strong className="text-[#334155]">{creditPreview}</strong>.
          </p>
          <label className="mt-4 block text-sm font-medium text-[#334155]">
            Reason <span className="text-[#dc2626]">*</span>
          </label>
          <select
            className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value)}
            disabled={pending}
          >
            {VOID_REASONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {reasonCode === "other" ? (
            <textarea
              className="mt-3 w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm"
              rows={2}
              placeholder="Additional detail"
              value={reasonDetail}
              onChange={(e) => setReasonDetail(e.target.value)}
            />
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
            Keep invoice
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => onConfirm(reasonCode, reasonDetail)}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#dc2626] px-5 text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
          >
            {pending ? "Voiding…" : "Void invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}