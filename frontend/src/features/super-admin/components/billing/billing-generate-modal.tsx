"use client";

import { Calendar, FileText, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import type { BillingGenerateForm, BillingManualCreatePayload } from "@/features/super-admin/types/billing-page";
import { cn } from "@/lib/utils";

function digitsOnly(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

function parseRupeeDigitsToCents(digits: string): number {
  if (!digits) return 0;
  return Number.parseInt(digits, 10) * 100;
}

function formatInrFromDigits(digits: string): string {
  if (!digits) return "";
  return Number.parseInt(digits, 10).toLocaleString("en-IN");
}

function formatInrFromCents(cents: number): string {
  return (cents / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function formatIsoDateDisplay(iso: string): string {
  if (!iso) return "—";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function taxLabelForOption(value: string, options: { value: string; label: string }[]): string {
  return options.find((o) => o.value === value)?.label ?? "Tax";
}

type Props = {
  open: boolean;
  pending: boolean;
  form: BillingGenerateForm | undefined;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: BillingManualCreatePayload) => void;
};

export function BillingGenerateModal({ open, pending, form, error, onClose, onSubmit }: Props) {
  const [tenantId, setTenantId] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [lineDescription, setLineDescription] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [unitPriceDigits, setUnitPriceDigits] = useState("");
  const [taxOption, setTaxOption] = useState("igst_18");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open) return;
    if (!form) return;
    setTenantId(form.college_options[0]?.value ?? "");
    setInvoiceDate(form.default_invoice_date);
    setDueDate(form.default_due_date);
    setLineDescription("");
    setQuantity(1);
    setUnitPriceDigits("");
    setTaxOption(form.tax_options[0]?.value ?? "igst_18");
    setNotes("");
  }, [open, form]);

  const collegeName = form?.college_options.find((o) => o.value === tenantId)?.label ?? "—";
  const unitCents = parseRupeeDigitsToCents(unitPriceDigits);
  const subtotalCents = unitCents * quantity;
  const taxRate = taxOption === "none" ? 0 : 0.18;
  const taxCents = Math.round(subtotalCents * taxRate);
  const totalCents = subtotalCents + taxCents;
  const taxOptions = form?.tax_options ?? [];
  const taxSummaryLabel = taxLabelForOption(taxOption, taxOptions);

  const summary = useMemo(
    () => ({
      subtotal: formatInrFromCents(subtotalCents),
      tax: formatInrFromCents(taxCents),
      total: formatInrFromCents(totalCents),
      line: formatInrFromCents(unitCents * quantity),
    }),
    [subtotalCents, taxCents, totalCents, unitCents, quantity],
  );

  if (!open) return null;

  const loadingForm = !form;
  const noColleges = (form?.college_options.length ?? 0) === 0;
  const canSubmit =
    !loadingForm &&
    !noColleges &&
    tenantId &&
    invoiceDate &&
    dueDate &&
    lineDescription.trim().length >= 2 &&
    unitCents > 0 &&
    !pending;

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
        aria-labelledby="generate-invoice-title"
        className="relative flex max-h-[min(92vh,820px)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="min-w-0">
            <h2 id="generate-invoice-title" className="text-lg font-semibold text-[#0f172a]">
              Generate invoice
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">Manual invoice outside the billing cycle</p>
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

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5 text-sm">
          {loadingForm ? (
            <p className="text-sm text-[#64748b]">Loading colleges and tax options…</p>
          ) : null}
          {noColleges ? (
            <p className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-sm text-[#92400e]">
              No colleges in the catalog yet. Run local seed or register a college, then try again.
            </p>
          ) : null}

          <Field label="College" required>
            <select
              className={inputCls}
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              disabled={pending || noColleges}
            >
              {(form?.college_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <div className="rounded-xl border border-[#e8ecf2] bg-[#f8fafc] p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748b]">
              <FileText className="size-3.5" aria-hidden />
              Invoice preview
            </p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <PreviewRow label="Billed to" value={collegeName} strong />
              <PreviewRow label="Payment terms" value="Net 15" />
              <PreviewRow label="Invoice date" value={formatIsoDateDisplay(invoiceDate)} />
              <PreviewRow label="Due date" value={formatIsoDateDisplay(dueDate)} />
              <PreviewRow label="Type" value="One-time · manual" className="sm:col-span-2" />
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Invoice date" required>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  type="date"
                  className={cn(inputCls, "pl-9")}
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  disabled={pending}
                />
              </div>
            </Field>
            <Field label="Due date" required>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  type="date"
                  className={cn(inputCls, "pl-9")}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={pending}
                />
              </div>
            </Field>
          </div>

          <Field label="Line item" required>
            <input
              className={inputCls}
              value={lineDescription}
              onChange={(e) => setLineDescription(e.target.value)}
              placeholder="Data migration services"
              disabled={pending}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantity">
              <input
                type="number"
                min={1}
                className={inputCls}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                disabled={pending}
              />
            </Field>
            <Field label="Unit price (₹)" required hint="Indian format, e.g. 1,50,000">
              <input
                className={inputCls}
                inputMode="numeric"
                value={formatInrFromDigits(unitPriceDigits)}
                onChange={(e) => setUnitPriceDigits(digitsOnly(e.target.value))}
                placeholder="1,50,000"
                disabled={pending}
              />
            </Field>
          </div>

          {unitCents > 0 ? (
            <p className="text-xs text-[#64748b]">
              Line total: <span className="font-medium text-[#334155]">₹{summary.line}</span> ({quantity} × ₹
              {formatInrFromCents(unitCents)})
            </p>
          ) : null}

          <Field label="Tax">
            <select
              className={inputCls}
              value={taxOption}
              onChange={(e) => setTaxOption(e.target.value)}
              disabled={pending}
            >
              {taxOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Notes" hint="Shown on the invoice and audit trail">
            <textarea
              className={`${inputCls} min-h-[96px] resize-y py-2.5`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Per SOW dated 20 Nov 2026"
              rows={3}
              disabled={pending}
            />
          </Field>

          {error ? <p className="text-sm font-medium text-[#dc2626]">{error}</p> : null}
        </div>

        <div className="shrink-0 border-t border-[#f1f5f9] bg-[#f8fafc] px-6 py-4">
          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-[#64748b]">Subtotal</dt>
              <dd className="mt-0.5 text-base font-semibold tabular-nums text-[#0f172a]">₹{summary.subtotal}</dd>
            </div>
            <div>
              <dt className="text-[#64748b]">{taxSummaryLabel}</dt>
              <dd className="mt-0.5 text-base font-semibold tabular-nums text-[#0f172a]">₹{summary.tax}</dd>
            </div>
            <div>
              <dt className="text-[#64748b]">Total</dt>
              <dd className="mt-0.5 text-base font-bold tabular-nums text-[#0f172a]">₹{summary.total}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" disabled={pending} onClick={onClose} className={btnSecondary}>
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() =>
                onSubmit({
                  tenant_id: tenantId,
                  invoice_date: invoiceDate,
                  due_date: dueDate,
                  line_description: lineDescription.trim(),
                  quantity,
                  unit_price_cents: unitCents,
                  tax_option: taxOption,
                  notes: notes.trim(),
                })
              }
              className={btnPrimary}
            >
              {pending ? "Creating…" : "Generate invoice"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15";
const btnSecondary =
  "inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-white disabled:opacity-60";
const btnPrimary =
  "inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60";

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-[#334155]">
        {label}
        {required ? <span className="text-[#dc2626]"> *</span> : null}
      </span>
      {hint ? <span className="mt-0.5 block text-xs font-normal text-[#94a3b8]">{hint}</span> : null}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function PreviewRow({
  label,
  value,
  strong,
  className,
}: {
  label: string;
  value: string;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs text-[#64748b]">{label}</dt>
      <dd className={cn("mt-0.5 text-[#334155]", strong && "font-semibold text-[#0f172a]")}>{value}</dd>
    </div>
  );
}