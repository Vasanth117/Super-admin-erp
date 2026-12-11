"use client";

import { FileText, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import type {
  ContractsCreateForm,
  ContractsCreatePayload,
  ContractsCreateQuotationOption,
} from "@/features/super-admin/types/contracts-page";

type Props = {
  open: boolean;
  pending: boolean;
  form: ContractsCreateForm | undefined;
  onClose: () => void;
  onSubmit: (payload: ContractsCreatePayload) => void;
};

export function ContractsNewContractModal({ open, pending, form, onClose, onSubmit }: Props) {
  const [quotationId, setQuotationId] = useState("");
  const [tenantId, setTenantId] = useState("");

  const selectedQuote: ContractsCreateQuotationOption | undefined = useMemo(
    () => form?.quotations.find((q) => q.quotation_id === quotationId),
    [form?.quotations, quotationId],
  );

  useEffect(() => {
    if (!open) return;
    const first = form?.quotations[0];
    setQuotationId(first?.quotation_id ?? "");
    setTenantId(first?.suggested_tenant_id ?? form?.tenant_options[0]?.value ?? "");
  }, [open, form]);

  useEffect(() => {
    if (!selectedQuote) return;
    if (selectedQuote.suggested_tenant_id) {
      setTenantId(selectedQuote.suggested_tenant_id);
    }
  }, [quotationId, selectedQuote]);

  if (!open) return null;

  const loadingForm = !form;
  const noQuotations = (form?.quotations.length ?? 0) === 0;
  const tenantLabel =
    form?.tenant_options.find((o) => o.value === tenantId)?.label ?? selectedQuote?.institution_name ?? "—";
  const canSubmit = !loadingForm && !noQuotations && quotationId && !pending;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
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
        aria-labelledby="new-contract-title"
        className="relative flex max-h-[min(92vh,760px)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="min-w-0">
            <h2 id="new-contract-title" className="text-[17px] font-semibold text-[#0f172a]">
              New contract
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">Create a draft agreement from an approved quotation.</p>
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
            <p className="text-sm text-[#64748b]">Loading quotations…</p>
          ) : null}

          {noQuotations && !loadingForm ? (
            <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]">
              <p className="font-medium">No quotations ready for a contract</p>
              <p className="mt-1 text-[#a16207]">
                Send or accept a quotation in CRM first. Contracts are issued from quotations in{" "}
                <span className="font-medium">Sent</span>, <span className="font-medium">Approved</span>, or{" "}
                <span className="font-medium">Accepted</span> status.
              </p>
              <Link
                href="/crm"
                className="mt-3 inline-flex text-sm font-semibold text-[#2563eb] hover:underline"
              >
                Open CRM
              </Link>
            </div>
          ) : null}

          {!noQuotations && !loadingForm ? (
            <>
              <Field label="Quotation" required>
                <select
                  className={inputCls}
                  value={quotationId}
                  onChange={(e) => setQuotationId(e.target.value)}
                  disabled={pending}
                >
                  {(form?.quotations ?? []).map((q) => (
                    <option key={q.quotation_id} value={q.quotation_id}>
                      {q.quotation_number} · {q.institution_name} · {q.value_display}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Link to college (tenant)"
                hint="Optional now; links billing and renewal calendar to the onboarded college"
              >
                <select
                  className={inputCls}
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  disabled={pending}
                >
                  <option value="">No tenant linked yet</option>
                  {(form?.tenant_options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>

              {selectedQuote ? (
                <div className="rounded-xl border border-[#e8ecf2] bg-[#f8fafc] p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#64748b]">
                    <FileText className="size-3.5" aria-hidden />
                    Contract preview
                  </p>
                  <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                    <PreviewRow label="Institution" value={selectedQuote.institution_name} strong />
                    <PreviewRow label="College tenant" value={tenantId ? tenantLabel : "Not linked"} />
                    <PreviewRow label="Plan" value={selectedQuote.plan_label} />
                    <PreviewRow label="Term" value={`${selectedQuote.contract_months} months`} />
                    <PreviewRow label="Contract value" value={selectedQuote.value_display} />
                    <PreviewRow label="Quotation status" value={selectedQuote.status_label} />
                  </dl>
                  <p className="mt-3 text-xs text-[#64748b]">
                    A draft contract is created from the quotation commercial snapshot. Activate it from the contract
                    detail page when ready.
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-[#f1f5f9] px-6 py-4">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" disabled={pending} onClick={onClose} className={btnSecondary}>
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              className={btnPrimary}
              onClick={() =>
                onSubmit({
                  quotation_id: quotationId,
                  tenant_id: tenantId || null,
                })
              }
            >
              {pending ? "Creating…" : "Create contract"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20";

const btnSecondary =
  "inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc] disabled:opacity-60";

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
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {hint ? <span className="mt-0.5 block text-xs font-normal text-[#94a3b8]">{hint}</span> : null}
      {children}
    </label>
  );
}

function PreviewRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-[#64748b]">{label}</dt>
      <dd className={`mt-0.5 text-[#334155] ${strong ? "font-semibold text-[#0f172a]" : ""}`}>{value}</dd>
    </div>
  );
}