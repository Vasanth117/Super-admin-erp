"use client";

import { Calendar, FileText, Upload, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import type { PaymentsOfflineRecordForm } from "@/features/super-admin/types/payments-page";

const MAX_PROOF_BYTES = 15 * 1024 * 1024;
const ACCEPT_PROOF = ".pdf,.png,.jpg,.jpeg,.webp";

type Props = {
  open: boolean;
  pending: boolean;
  form: PaymentsOfflineRecordForm | undefined;
  onClose: () => void;
  onSubmit: (payload: {
    invoice_id: string;
    amount_cents: number;
    method: string;
    provider_ref: string;
    payment_date: string;
    proofFile?: File | null;
  }) => void;
};

function formatInrInput(cents: number): string {
  return Math.round(cents / 100).toLocaleString("en-IN");
}

function parseInrInput(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const rupees = Number(digits);
  if (!Number.isFinite(rupees) || rupees <= 0) return null;
  return rupees * 100;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileTypeLabel(name: string): string {
  const ext = name.split(".").pop()?.toUpperCase();
  return ext === "PDF" ? "PDF" : ext ?? "File";
}

export function PaymentsOfflineModal({ open, pending, form, onClose, onSubmit }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [invoiceId, setInvoiceId] = useState("");
  const [amountText, setAmountText] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [method, setMethod] = useState("neft");
  const [providerRef, setProviderRef] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);

  const selectedInvoice = useMemo(
    () => form?.invoice_options.find((o) => o.value === invoiceId),
    [form, invoiceId],
  );

  useEffect(() => {
    if (!open || !form) return;
    const first = form.invoice_options[0];
    setInvoiceId(first?.value ?? "");
    setAmountText(first ? formatInrInput(first.outstanding_cents) : "");
    setPaymentDate(form.default_payment_date);
    setMethod(form.method_options[0]?.value ?? "neft");
    setProviderRef("");
    setProofFile(null);
    setProofError(null);
  }, [open, form]);

  useEffect(() => {
    if (selectedInvoice) {
      setAmountText(formatInrInput(selectedInvoice.outstanding_cents));
    }
  }, [selectedInvoice?.value, selectedInvoice?.outstanding_cents]);

  if (!open) return null;

  const amountCents = parseInrInput(amountText);

  function pickProof(file: File | undefined) {
    if (!file) return;
    setProofError(null);
    if (file.size > MAX_PROOF_BYTES) {
      setProofError("File must be 15 MB or smaller.");
      return;
    }
    const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!ACCEPT_PROOF.split(",").includes(ext)) {
      setProofError("Use PDF, PNG, JPG, or WEBP.");
      return;
    }
    setProofFile(file);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close"
        disabled={pending}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[min(92vh,720px)] w-full max-w-[520px] overflow-y-auto rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="sticky top-0 z-[1] flex items-start justify-between gap-4 border-b border-[#f1f5f9] bg-white px-6 py-5">
          <div>
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Record offline payment</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              For NEFT, RTGS, or cheque payments received outside the payment gateway.
            </p>
          </div>
          <button
            type="button"
            disabled={pending}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <label className="block text-sm font-medium text-[#334155]">
            Invoice <span className="text-[#dc2626]">*</span>
            <select
              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
              value={invoiceId}
              disabled={pending || !form?.invoice_options.length}
              onChange={(e) => setInvoiceId(e.target.value)}
            >
              {!form?.invoice_options.length ? <option value="">No open invoices</option> : null}
              {form?.invoice_options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {!form?.invoice_options.length ? (
              <p className="mt-2 text-xs text-[#64748b]">
                Issue an invoice from{" "}
                <Link href="/billing" className="font-medium text-[#2563eb] hover:underline">
                  Billing & invoices
                </Link>{" "}
                first, then return here to record payment.
              </p>
            ) : null}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#334155]">
              Amount received (₹) <span className="text-[#dc2626]">*</span>
              <input
                className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm tabular-nums"
                value={amountText}
                disabled={pending}
                onChange={(e) => setAmountText(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-[#334155]">
              Payment date <span className="text-[#dc2626]">*</span>
              <div className="relative mt-1.5">
                <input
                  className="h-10 w-full rounded-lg border border-[#e2e8f0] px-3 pr-10 text-sm"
                  value={paymentDate}
                  disabled={pending}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  placeholder="04 Dec 2026"
                />
                <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#334155]">
              Method <span className="text-[#dc2626]">*</span>
              <select
                className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
                value={method}
                disabled={pending}
                onChange={(e) => setMethod(e.target.value)}
              >
                {(form?.method_options ?? []).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-[#334155]">
              UTR / reference <span className="text-[#dc2626]">*</span>
              <input
                className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm"
                value={providerRef}
                disabled={pending}
                placeholder="Bank UTR or cheque number"
                onChange={(e) => setProviderRef(e.target.value)}
              />
            </label>
          </div>

          <div>
            <p className="text-sm font-medium text-[#334155]">Proof of payment</p>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT_PROOF}
              className="sr-only"
              disabled={pending}
              onChange={(e) => {
                pickProof(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {proofFile ? (
              <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3">
                <FileText className="size-9 shrink-0 text-[#2563eb]" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#0f172a]">{proofFile.name}</p>
                  <p className="text-xs text-[#64748b]">
                    {fileTypeLabel(proofFile.name)} · {formatFileSize(proofFile.size)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={pending}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-white"
                  aria-label="Remove file"
                  onClick={() => setProofFile(null)}
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={pending}
                onClick={() => inputRef.current?.click()}
                className="mt-1.5 flex w-full items-center gap-3 rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-4 text-left text-sm text-[#64748b] transition-colors hover:border-[#94a3b8] hover:bg-[#f1f5f9]"
              >
                <Upload className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
                <span>
                  <span className="font-medium text-[#334155]">Upload NEFT advice or cheque scan</span>
                  <span className="mt-0.5 block text-xs">PDF or image, up to 15 MB (optional)</span>
                </span>
              </button>
            )}
            {proofError ? <p className="mt-2 text-xs font-medium text-[#dc2626]">{proofError}</p> : null}
          </div>

        </div>

        <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-[#f1f5f9] bg-white px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={
              pending || !invoiceId || !amountCents || !providerRef.trim() || !paymentDate.trim()
            }
            onClick={() => {
              if (!amountCents || !invoiceId) return;
              onSubmit({
                invoice_id: invoiceId,
                amount_cents: amountCents,
                method,
                provider_ref: providerRef.trim(),
                payment_date: paymentDate.trim(),
                proofFile,
              });
            }}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50"
          >
            {pending ? "Recording…" : "Record payment"}
          </button>
        </div>
      </div>
    </div>
  );
}