"use client";

import { X } from "lucide-react";
import { useState } from "react";

type Props = {
  open: boolean;
  pending: boolean;
  invoiceNumber: string;
  amountDueDisplay: string;
  amountDueCents: number;
  error: string | null;
  onClose: () => void;
  onConfirm: (amountCents: number, providerRef: string) => void;
};

export function BillingRecordPaymentModal({
  open,
  pending,
  invoiceNumber,
  amountDueDisplay,
  amountDueCents,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [providerRef, setProviderRef] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close"
        disabled={pending}
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-[#e8ecf2] bg-white p-6 shadow-xl" role="dialog">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Record payment</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              {invoiceNumber} · Amount due {amountDueDisplay}
            </p>
          </div>
          <button type="button" disabled={pending} onClick={onClose} aria-label="Close">
            <X className="size-5 text-[#64748b]" />
          </button>
        </div>
        <label className="mt-4 block text-sm font-medium text-[#334155]">Reference / UTR (optional)</label>
        <input
          className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm"
          value={providerRef}
          onChange={(e) => setProviderRef(e.target.value)}
          placeholder="NEFT reference"
        />
        {error ? <p className="mt-3 text-sm text-[#dc2626]">{error}</p> : null}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="h-10 rounded-lg border border-[#e2e8f0] px-4 text-sm font-medium text-[#334155] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => onConfirm(amountDueCents, providerRef.trim())}
            className="h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Saving…" : "Record full payment"}
          </button>
        </div>
      </div>
    </div>
  );
}