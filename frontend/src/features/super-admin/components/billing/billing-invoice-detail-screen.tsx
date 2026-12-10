"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Ban, Banknote, Download, Info, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  fetchInvoiceDetailPage,
  recordInvoicePayment,
  resendInvoice,
  voidInvoice,
} from "@/features/super-admin/api/billing-page";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { BillingInvoicePdfModal } from "@/features/super-admin/components/billing/billing-invoice-pdf-modal";
import { BillingRecordPaymentModal } from "@/features/super-admin/components/billing/billing-record-payment-modal";
import { BillingResendModal } from "@/features/super-admin/components/billing/billing-resend-modal";
import { BillingVoidModal } from "@/features/super-admin/components/billing/billing-void-modal";
import { SaActionHint } from "@/features/super-admin/components/billing/sa-action-hint";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BTN_OUTLINE =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] shadow-sm transition-colors hover:bg-[#f8fafc]";
const BTN_PRIMARY =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1d4ed8]";
const BTN_DANGER =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 text-sm font-medium text-[#dc2626] shadow-sm transition-colors hover:bg-[#fee2e2]";

const STEP_DOT: Record<string, string> = {
  complete: "bg-[#2563eb] ring-4 ring-[#dbeafe]",
  current: "bg-[#2563eb] ring-4 ring-[#dbeafe]",
  upcoming: "bg-white ring-2 ring-[#cbd5e1]",
  muted: "bg-[#e2e8f0]",
};

export function BillingInvoiceDetailScreen({
  invoiceId,
  initialAction,
}: {
  invoiceId: string;
  initialAction?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [voidOpen, setVoidOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [resendOpen, setResendOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    title: string;
    message: string;
    tone: "success" | "error";
  }>({ open: false, title: "", message: "", tone: "success" });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.billingInvoiceDetail(invoiceId),
    queryFn: () => fetchInvoiceDetailPage(invoiceId),
  });

  const voidMutation = useMutation({
    mutationFn: (payload: { reason_code: string; reason_detail: string }) => voidInvoice(invoiceId, payload),
    onSuccess: async () => {
      setVoidOpen(false);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "billing-page"] });
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.billingInvoiceDetail(invoiceId) });
      router.push("/billing");
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not void invoice"),
  });

  const payMutation = useMutation({
    mutationFn: (payload: { amount_cents: number; provider_ref?: string }) =>
      recordInvoicePayment(invoiceId, { amount_cents: payload.amount_cents, provider_ref: payload.provider_ref }),
    onSuccess: async () => {
      setPayOpen(false);
      setActionError(null);
      setFeedback({
        open: true,
        title: "Payment recorded",
        message: "This invoice balance was updated. Payment status on the right will refresh shortly.",
        tone: "success",
      });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "billing-page"] });
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.billingInvoiceDetail(invoiceId) });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not record payment"),
  });

  const consumedInitialAction = useRef(false);

  useEffect(() => {
    if (!data || !initialAction || consumedInitialAction.current) return;
    consumedInitialAction.current = true;
    const action = initialAction.toLowerCase();
    if (action === "pdf" || action === "download") setPdfOpen(true);
    else if (action === "resend") {
      setActionError(null);
      setResendOpen(true);
    } else if (action === "pay" || action === "record-payment") {
      setActionError(null);
      setPayOpen(true);
    } else if (action === "void") {
      setActionError(null);
      setVoidOpen(true);
    }
    router.replace(`/billing/${encodeURIComponent(invoiceId)}`, { scroll: false });
  }, [data, initialAction, invoiceId, router]);

  const resendMutation = useMutation({
    mutationFn: () => resendInvoice(invoiceId),
    onSuccess: () => {
      setResendOpen(false);
      setActionError(null);
      const email = data?.billing_email?.trim();
      setFeedback({
        open: true,
        title: "Invoice sent",
        message: email
          ? `A copy of this invoice was resent to ${email}.`
          : "A copy of this invoice was resent to the billing contact.",
        tone: "success",
      });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Resend failed"),
  });

  if (isLoading && !data) return <Shimmer className="h-[560px] w-full rounded-xl" />;

  if (isError || !data) {
    return (
      <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
        {error instanceof Error ? error.message : "Invoice not found"}
        <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
          Retry
        </Button>
      </p>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      <BillingVoidModal
        open={voidOpen}
        pending={voidMutation.isPending}
        invoiceNumber={data.invoice_number}
        creditPreview={data.total_display}
        error={voidOpen ? actionError : null}
        onClose={() => {
          if (!voidMutation.isPending) {
            setVoidOpen(false);
            setActionError(null);
          }
        }}
        onConfirm={(reason_code, reason_detail) => voidMutation.mutate({ reason_code, reason_detail })}
      />
      <BillingInvoicePdfModal
        open={pdfOpen}
        invoiceId={invoiceId}
        invoiceNumber={data.invoice_number}
        onClose={() => setPdfOpen(false)}
      />
      <BillingResendModal
        open={resendOpen}
        pending={resendMutation.isPending}
        invoiceNumber={data.invoice_number}
        billingEmail={data.billing_email}
        error={resendOpen ? actionError : null}
        onClose={() => {
          if (!resendMutation.isPending) {
            setResendOpen(false);
            setActionError(null);
          }
        }}
        onConfirm={() => resendMutation.mutate()}
      />
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
      <BillingRecordPaymentModal
        open={payOpen}
        pending={payMutation.isPending}
        invoiceNumber={data.invoice_number}
        amountDueDisplay={data.amount_due_display}
        amountDueCents={data.amount_due_cents}
        error={payOpen ? actionError : null}
        onClose={() => {
          if (!payMutation.isPending) {
            setPayOpen(false);
            setActionError(null);
          }
        }}
        onConfirm={(amount_cents, provider_ref) => payMutation.mutate({ amount_cents, provider_ref })}
      />

      <Link href="/billing" className="inline-flex items-center gap-1 text-sm text-[#64748b] hover:text-[#334155]">
        <ArrowLeft className="size-4" />
        Invoices
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] font-bold tracking-tight text-[#0f172a]">{data.invoice_number}</h1>
            <DotPill label={data.status_label} tone={data.status_tone} />
          </div>
          <p className="mt-1 text-sm text-[#64748b]">{data.college_name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SaActionHint hint="Preview the tax invoice and save a PDF copy to your device.">
            <button type="button" className={BTN_OUTLINE} onClick={() => setPdfOpen(true)}>
              <Download className="size-4 shrink-0 opacity-80" aria-hidden />
              Download invoice
            </button>
          </SaActionHint>
          <SaActionHint hint="Email this invoice again to the college billing contact.">
            <button
              type="button"
              className={BTN_OUTLINE}
              onClick={() => {
                setActionError(null);
                setResendOpen(true);
              }}
            >
              <Mail className="size-4 shrink-0 opacity-80" aria-hidden />
              Resend
            </button>
          </SaActionHint>
          {data.can_record_payment ? (
            <SaActionHint hint="Mark this invoice as paid when you receive NEFT, UPI, or another offline payment.">
              <button
                type="button"
                className={BTN_PRIMARY}
                onClick={() => {
                  setActionError(null);
                  setPayOpen(true);
                }}
              >
                <Banknote className="size-4 shrink-0 opacity-90" aria-hidden />
                Record payment
              </button>
            </SaActionHint>
          ) : null}
          {data.can_void ? (
            <SaActionHint hint="Permanently cancel this invoice. A matching credit note is created, the college is notified, and the invoice cannot be reopened.">
              <button
                type="button"
                className={BTN_DANGER}
                onClick={() => {
                  setActionError(null);
                  setVoidOpen(true);
                }}
              >
                <Ban className="size-4 shrink-0 opacity-90" aria-hidden />
                Void invoice
              </button>
            </SaActionHint>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className={cn(saShell.card, "p-6")}>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Meta label="Billed to" value={data.billed_to} bold />
            <Meta label="GSTIN" value={data.gstin?.trim() || "Not on file"} bold />
            <Meta label="Billing email" value={data.billing_email ?? "—"} />
            <Meta label="Issue date" value={data.issue_date_display} />
            <Meta label="Due date" value={data.due_date_display} />
            <Meta label="Place of supply" value={data.place_of_supply?.trim() || "Not on file"} />
            <Meta label="Payment terms" value={data.payment_terms} />
            {data.billing_address_line ? (
              <Meta label="Address" value={data.billing_address_line} className="sm:col-span-2 lg:col-span-3" />
            ) : null}
          </dl>

          {data.plan_modules.length > 0 ? (
            <div className="mt-5 rounded-xl border border-[#e8ecf2] bg-[#f8fafc] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">Included platform modules</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {data.plan_modules.map((mod) => (
                  <li
                    key={mod}
                    className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#334155] ring-1 ring-[#e2e8f0]"
                  >
                    {mod}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-[#f8fafc] text-xs font-medium text-[#64748b]">
                <tr>
                  {["Description", "Period", "Qty", "Amount"].map((h) => (
                    <th key={h} className={cn("px-3 py-2 text-left", h === "Amount" ? "text-right" : "")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.line_items.map((line, idx) => (
                  <tr key={idx} className="border-t border-[#f1f5f9]">
                    <td className="px-3 py-3 font-medium text-[#334155]">{line.description}</td>
                    <td className="px-3 py-3 text-[#64748b]">{line.period_display ?? "—"}</td>
                    <td className="px-3 py-3 text-[#64748b]">{line.quantity}</td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums">{line.amount_display}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <dl className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-[#64748b]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#334155]">{data.subtotal_display}</dd>
              </div>
              <div className="flex justify-between text-[#64748b]">
                <dt>{data.tax_label}</dt>
                <dd className="tabular-nums text-[#334155]">{data.tax_display}</dd>
              </div>
              <div className="flex justify-between font-semibold text-[#0f172a]">
                <dt>Total</dt>
                <dd className="tabular-nums">{data.total_display}</dd>
              </div>
              <div className="flex justify-between border-t border-[#f1f5f9] pt-2 font-semibold text-[#0f172a]">
                <dt>Amount due</dt>
                <dd className="tabular-nums">{data.amount_due_display}</dd>
              </div>
            </dl>
          </div>
          {data.notes ? <p className="mt-4 text-xs text-[#64748b]">Notes: {data.notes}</p> : null}
        </div>

        <aside className="space-y-4">
          <section className={cn(saShell.card, "p-5")}>
            <h2 className="text-sm font-semibold text-[#0f172a]">Payment status</h2>
            <ul className="mt-4 space-y-4">
              {data.payment_steps.map((step, idx) => (
                <li key={step.key} className="relative flex gap-3 pl-0">
                  {idx < data.payment_steps.length - 1 ? (
                    <span className="absolute left-[7px] top-6 h-[calc(100%-4px)] w-px bg-[#e2e8f0]" aria-hidden />
                  ) : null}
                  <span className={cn("relative z-[1] mt-1 size-3.5 shrink-0 rounded-full", STEP_DOT[step.state])} />
                  <div>
                    <p className="text-sm font-medium text-[#334155]">{step.title}</p>
                    {step.subtitle ? <p className="text-xs text-[#64748b]">{step.subtitle}</p> : null}
                    {step.date_display ? <p className="text-xs text-[#94a3b8]">{step.date_display}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <div className="flex gap-2 rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4 text-xs leading-relaxed text-[#1e40af]">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{data.info_callout}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Meta({
  label,
  value,
  bold,
  className,
}: {
  label: string;
  value: string;
  bold?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium text-[#64748b]">{label}</dt>
      <dd className={cn("mt-1 text-sm text-[#334155]", bold && "font-semibold text-[#0f172a]")}>{value}</dd>
    </div>
  );
}