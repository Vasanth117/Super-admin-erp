"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, MoreHorizontal, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  createManualInvoice,
  fetchBillingGenerateForm,
  fetchBillingPage,
  fetchInvoiceDetailPage,
  resendInvoice,
} from "@/features/super-admin/api/billing-page";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { BillingGenerateModal } from "@/features/super-admin/components/billing/billing-generate-modal";
import { BillingInvoicePdfModal } from "@/features/super-admin/components/billing/billing-invoice-pdf-modal";
import { BillingInvoiceRowMenu } from "@/features/super-admin/components/billing/billing-invoice-row-menu";
import { BillingResendModal } from "@/features/super-admin/components/billing/billing-resend-modal";
import { CollegeCell, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type {
  BillingInvoiceRow,
  BillingInvoiceTabKey,
  BillingPageQuery,
} from "@/features/super-admin/types/billing-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 25, 50];

export function BillingListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchDraft, setSearchDraft] = useState("");
  const [tab, setTab] = useState<BillingInvoiceTabKey>("all");
  const [planCode, setPlanCode] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [rowMenu, setRowMenu] = useState<{ row: BillingInvoiceRow; anchor: HTMLElement } | null>(null);
  const [pdfTarget, setPdfTarget] = useState<{ invoiceId: string; invoiceNumber: string } | null>(null);
  const [resendTarget, setResendTarget] = useState<BillingInvoiceRow | null>(null);
  const [listActionError, setListActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    title: string;
    message: string;
    tone: "success" | "error";
  }>({ open: false, title: "", message: "", tone: "success" });

  const filters: BillingPageQuery = useMemo(
    () => ({
      search: searchDraft || undefined,
      tab,
      plan_code: planCode || undefined,
      date_range: dateRange || undefined,
      limit,
      offset,
    }),
    [searchDraft, tab, planCode, dateRange, limit, offset],
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.billingPage(filters),
    queryFn: () => fetchBillingPage(filters),
  });

  const generateFormQuery = useQuery({
    queryKey: superAdminQueryKeys.billingGenerateForm(),
    queryFn: fetchBillingGenerateForm,
    enabled: generateOpen,
  });

  const resendDetailQuery = useQuery({
    queryKey: superAdminQueryKeys.billingInvoiceDetail(resendTarget?.invoice_id ?? ""),
    queryFn: () => fetchInvoiceDetailPage(resendTarget!.invoice_id),
    enabled: Boolean(resendTarget),
  });

  const resendMutation = useMutation({
    mutationFn: (invoiceId: string) => resendInvoice(invoiceId),
    onSuccess: (_data, invoiceId) => {
      setResendTarget(null);
      setListActionError(null);
      const email = resendDetailQuery.data?.billing_email?.trim();
      setFeedback({
        open: true,
        title: "Invoice sent",
        message: email
          ? `A copy of this invoice was resent to ${email}.`
          : "A copy of this invoice was resent to the billing contact.",
        tone: "success",
      });
      void queryClient.invalidateQueries({ queryKey: ["super-admin", "billing-page"] });
      void queryClient.invalidateQueries({
        queryKey: superAdminQueryKeys.billingInvoiceDetail(invoiceId),
      });
    },
    onError: (e) => setListActionError(e instanceof Error ? e.message : "Resend failed"),
  });

  const generateMutation = useMutation({
    mutationFn: createManualInvoice,
    onSuccess: async (result) => {
      setGenerateOpen(false);
      setGenerateError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "billing-page"] });
      router.push(`/billing/${encodeURIComponent(result.invoice_id)}`);
    },
    onError: (e) => setGenerateError(e instanceof Error ? e.message : "Could not create invoice"),
  });

  if (isLoading && !data) return <Shimmer className="h-[640px] w-full rounded-xl" />;

  const total = data?.total ?? 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + (data?.rows.length ?? 0), total);
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.floor(offset / limit) + 1;

  function exportCsv() {
    const rows = data?.rows ?? [];
    const header = ["Invoice", "College", "Issued", "Amount", "Status"];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [r.invoice_number, `"${r.college_name.replace(/"/g, '""')}"`, r.issued_display, r.amount_display, r.status_label].join(
          ",",
        ),
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "platform-invoices.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-w-0 space-y-6">
      {pdfTarget ? (
        <BillingInvoicePdfModal
          open
          invoiceId={pdfTarget.invoiceId}
          invoiceNumber={pdfTarget.invoiceNumber}
          onClose={() => setPdfTarget(null)}
        />
      ) : null}
      {resendTarget ? (
        <BillingResendModal
          open
          pending={resendMutation.isPending}
          invoiceNumber={resendTarget.invoice_number}
          billingEmail={resendDetailQuery.data?.billing_email}
          error={listActionError}
          onClose={() => {
            if (!resendMutation.isPending) {
              setResendTarget(null);
              setListActionError(null);
            }
          }}
          onConfirm={() => resendMutation.mutate(resendTarget.invoice_id)}
        />
      ) : null}
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
      {rowMenu ? (
        <BillingInvoiceRowMenu
          row={rowMenu.row}
          anchorEl={rowMenu.anchor}
          onClose={() => setRowMenu(null)}
          onDownload={() =>
            setPdfTarget({
              invoiceId: rowMenu.row.invoice_id,
              invoiceNumber: rowMenu.row.invoice_number,
            })
          }
          onResend={() => {
            setListActionError(null);
            setResendTarget(rowMenu.row);
          }}
          onRecordPayment={() =>
            router.push(
              `/billing/${encodeURIComponent(rowMenu.row.invoice_id)}?action=record-payment`,
            )
          }
          onVoid={() =>
            router.push(`/billing/${encodeURIComponent(rowMenu.row.invoice_id)}?action=void`)
          }
        />
      ) : null}
      <BillingGenerateModal
        open={generateOpen}
        pending={generateMutation.isPending}
        form={generateFormQuery.data}
        error={generateError ?? (generateFormQuery.isError ? "Could not load form" : null)}
        onClose={() => {
          if (!generateMutation.isPending) {
            setGenerateOpen(false);
            setGenerateError(null);
          }
        }}
        onSubmit={(payload) => generateMutation.mutate(payload)}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Billing & invoices</h1>
          {(data?.need_action_count ?? 0) > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-white px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
              <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden />
              {data?.need_action_count} need action
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Export
          </button>
          <button
            type="button"
            onClick={() => setGenerateOpen(true)}
            className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            Generate invoice
          </button>
        </div>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Failed to load billing"}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.kpis ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={kpi} />
        ))}
      </div>

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="flex gap-6 overflow-x-auto border-b border-[#f1f5f9] px-4">
          {(data?.tabs ?? []).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                setOffset(0);
              }}
              className={cn(
                "shrink-0 border-b-2 py-3 text-sm font-medium transition-colors",
                tab === t.key
                  ? "border-[#2563eb] text-[#2563eb]"
                  : "border-transparent text-[#64748b] hover:text-[#334155]",
              )}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-b border-[#f1f5f9] p-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
            <input
              className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pl-9 pr-3 text-sm"
              placeholder="Search invoice no. or college…"
              value={searchDraft}
              onChange={(e) => {
                setSearchDraft(e.target.value);
                setOffset(0);
              }}
            />
          </div>
          <select
            className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setOffset(0);
            }}
          >
            {(data?.filters.date_range_options ?? []).map((o) => (
              <option key={o.value || "all"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm" value={planCode} onChange={(e) => {
            setPlanCode(e.target.value);
            setOffset(0);
          }}>
            {(data?.filters.plan_options ?? []).map((o) => (
              <option key={o.value || "plan"} value={o.value}>
                {o.value === "" ? "Plan" : o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" className="size-4 rounded border-[#cbd5e1]" aria-label="Select all" disabled />
                </th>
                {["Invoice", "College", "Issued", "Amount (incl. GST)", "Status", ""].map((h) => (
                  <th key={h || "actions"} className={cn("px-3 py-3", h === "Amount (incl. GST)" ? "text-right" : "")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {(data?.rows ?? []).map((row) => (
                <tr key={row.invoice_id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3">
                    <input type="checkbox" className="size-4 rounded border-[#cbd5e1]" aria-label={`Select ${row.invoice_number}`} />
                  </td>
                  <td className="px-3 py-3">
                    <Link
                      href={`/billing/${encodeURIComponent(row.invoice_id)}`}
                      className="inline-flex rounded-md bg-[#f1f5f9] px-2 py-0.5 font-mono text-xs font-medium text-[#2563eb] hover:bg-[#e2e8f0]"
                    >
                      {row.invoice_number}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <CollegeCell
                      tenantId={row.tenant_id}
                      name={row.college_name}
                      subtitle={row.plan_label ?? undefined}
                      initials={row.college_initials}
                      href={`/tenants/${encodeURIComponent(row.tenant_id)}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#64748b]">{row.issued_display}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-[#334155]">
                    {row.amount_display}
                  </td>
                  <td className="px-3 py-3">
                    <DotPill label={row.status_label} tone={row.status_tone} />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      className="inline-flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc] data-[open=true]:bg-[#f1f5f9]"
                      title="Invoice actions"
                      aria-label={`Actions for ${row.invoice_number}`}
                      aria-haspopup="menu"
                      aria-expanded={rowMenu?.row.invoice_id === row.invoice_id}
                      data-open={rowMenu?.row.invoice_id === row.invoice_id}
                      onClick={(e) => {
                        e.stopPropagation();
                        const anchor = e.currentTarget;
                        if (rowMenu?.row.invoice_id === row.invoice_id) setRowMenu(null);
                        else setRowMenu({ row, anchor });
                      }}
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!data?.rows?.length ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#64748b]">
                    No invoices match your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#f1f5f9] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#64748b]">
            Showing {pageStart}–{pageEnd} of {total} invoices
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-[#64748b]">
              Rows per page
              <select
                className="h-8 rounded-md border border-[#e2e8f0] px-2 text-sm"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setOffset(0);
                }}
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - limit))}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-[#e2e8f0] disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-[2rem] text-center text-sm font-medium text-[#2563eb]">{currentPage}</span>
              <button
                type="button"
                disabled={offset + limit >= total}
                onClick={() => setOffset(offset + limit)}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-[#e2e8f0] disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
              <span className="text-xs text-[#94a3b8]">of {pageCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}