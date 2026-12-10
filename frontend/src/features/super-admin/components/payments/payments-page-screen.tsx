"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import {
  fetchPaymentsOfflineForm,
  fetchPaymentsPage,
  recordOfflinePayment,
} from "@/features/super-admin/api/payments-page";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { CollegeCell, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PaymentsCollectionsChart } from "@/features/super-admin/components/payments/payments-collections-chart";
import { PaymentsMethodsChart } from "@/features/super-admin/components/payments/payments-methods-chart";
import { PaymentsOfflineModal } from "@/features/super-admin/components/payments/payments-offline-modal";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function transactionPillTone(row: { status: string; status_tone: string }): string {
  if (row.status === "success") return "paid";
  if (row.status === "failed") return "overdue";
  if (row.status === "pending") return "draft";
  return "muted";
}

export function PaymentsPageScreen() {
  const queryClient = useQueryClient();
  const [offlineOpen, setOfflineOpen] = useState(false);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState({
    open: false,
    title: "",
    message: "",
    tone: "success" as "success" | "error",
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.paymentsPage(),
    queryFn: () => fetchPaymentsPage(20),
  });

  const offlineFormQuery = useQuery({
    queryKey: superAdminQueryKeys.paymentsOfflineForm(),
    queryFn: fetchPaymentsOfflineForm,
    enabled: offlineOpen,
  });

  const recordMutation = useMutation({
    mutationFn: recordOfflinePayment,
    onSuccess: async (result) => {
      setOfflineOpen(false);
      setOfflineError(null);
      setFeedback({
        open: true,
        title: "Payment recorded",
        message: `${result.amount_paid_display} applied. Invoice status is now ${result.invoice_status.replace(/_/g, " ")}.`,
        tone: "success",
      });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "payments-page"] });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "billing-page"] });
    },
    onError: (e) => setOfflineError(e instanceof Error ? e.message : "Could not record payment"),
  });

  if (isLoading && !data) return <Shimmer className="h-[640px] w-full rounded-xl" />;

  function exportCsv() {
    const rows = data?.transactions ?? [];
    const header = ["Transaction", "College", "Method", "Amount", "Date", "Status"];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.transaction_label,
          `"${r.college_name.replace(/"/g, '""')}"`,
          r.method_label,
          r.amount_display,
          r.date_display,
          r.status_label,
        ].join(","),
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "platform-payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-w-0 space-y-6">
      <PaymentsOfflineModal
        open={offlineOpen}
        pending={recordMutation.isPending}
        form={offlineFormQuery.data}
        error={offlineError ?? (offlineFormQuery.isError ? "Could not load form" : null)}
        onClose={() => {
          if (!recordMutation.isPending) {
            setOfflineOpen(false);
            setOfflineError(null);
          }
        }}
        onSubmit={(payload) => recordMutation.mutate(payload)}
      />
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Payments & revenue</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] shadow-sm hover:bg-[#f8fafc]"
          >
            Export
          </button>
          <button
            type="button"
            onClick={() => {
              setOfflineError(null);
              setOfflineOpen(true);
            }}
            className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d4ed8]"
          >
            Record offline payment
          </button>
        </div>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Failed to load payments"}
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

      <div className="grid gap-5 lg:grid-cols-2">
        <PaymentsCollectionsChart points={data?.collections ?? []} />
        <PaymentsMethodsChart
          totalPayments={data?.payment_methods.total_payments ?? 0}
          segments={data?.payment_methods.segments ?? []}
        />
      </div>

      <section className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#0f172a]">Recent transactions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
              <tr>
                {["Transaction", "College", "Method", "Amount", "Date", "Status"].map((h) => (
                  <th
                    key={h}
                    className={cn("px-4 py-3", h === "Amount" ? "text-right" : "")}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {(data?.transactions ?? []).map((row) => (
                <tr key={`${row.payment_id}-${row.transaction_label}`} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3">
                    {row.invoice_id ? (
                      <Link
                        href={`/billing/${encodeURIComponent(row.invoice_id)}`}
                        className="font-mono text-xs font-medium text-[#2563eb] hover:underline"
                      >
                        {row.transaction_label}
                      </Link>
                    ) : (
                      <span className="font-mono text-xs font-medium text-[#334155]">{row.transaction_label}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <CollegeCell
                      tenantId={row.tenant_id}
                      name={row.college_name}
                      initials={row.college_initials}
                      href={`/tenants/${encodeURIComponent(row.tenant_id)}`}
                    />
                  </td>
                  <td className="px-4 py-3 text-[#64748b]">{row.method_label}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-[#334155]">
                    {row.amount_display}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[#64748b]">{row.date_display}</td>
                  <td className="px-4 py-3">
                    <DotPill label={row.status_label} tone={transactionPillTone(row)} />
                  </td>
                </tr>
              ))}
              {!data?.transactions?.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-[#64748b]">
                    No payment activity yet. Record an offline payment or collect via the gateway.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}