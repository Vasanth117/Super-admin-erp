"use client";

import { useQuery } from "@tanstack/react-query";
import { CreditCard, Wallet } from "lucide-react";
import { useState } from "react";

import { fetchTenantBillingPage } from "@/features/super-admin/api/tenant-billing-page";
import { TenantBillingDetailDialog } from "@/features/super-admin/components/tenants/tenant-billing-detail-dialog";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantBillingActivityRow } from "@/features/super-admin/types/tenant-billing-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  fee_gateway: "Fee collection",
  integration: "Integration",
  payroll: "Payroll",
};

function toneToPill(tone: string): "active" | "warning" | "muted" | "error" | "paid" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  if (tone === "paid") return "paid";
  return "muted";
}

export function TenantDetailBillingPanel({ tenantId }: { tenantId: string }) {
  const [selected, setSelected] = useState<TenantBillingActivityRow | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantBillingPage(tenantId),
    queryFn: () => fetchTenantBillingPage(tenantId),
  });

  const metrics = data?.summary.metrics ?? [];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {isLoading && !data
          ? [1, 2, 3, 4].map((n) => (
              <div key={n} className={cn(saShell.card, "px-4 py-3")}>
                <Shimmer className="h-3 w-20" variant="muted" />
                <Shimmer className="mt-2 h-6 w-16" />
              </div>
            ))
          : metrics.map((m) => (
              <div key={m.key} className={cn(saShell.card, "px-4 py-3")}>
                <p className="text-[11px] font-medium text-[#94a3b8]">{m.label}</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0f172a]">{m.display_value}</p>
              </div>
            ))}
        {data?.summary ? (
          <div className={cn(saShell.card, "flex flex-col justify-center px-4 py-3")}>
            <p className="text-[11px] font-medium text-[#94a3b8]">Platform payment</p>
            <div className="mt-1">
              <DotPill
                label={data.summary.payment_status_label}
                tone={toneToPill(data.summary.payment_status_tone)}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Payment methods & services</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Gateways, integrations, and payroll this college uses (fee Razorpay, payroll, platform billing).
          </p>
        </div>
        {isError ? (
          <div className="px-5 py-10 text-center text-sm text-[#64748b]">
            Could not load billing.
            <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
                <tr>
                  {["Service", "Provider", "Environment", "Status", "Last activity"].map((h) => (
                    <th key={h} className="px-5 py-2.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-6">
                      <Shimmer className="h-6 w-full" />
                    </td>
                  </tr>
                ) : (data?.channels ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#64748b]">
                      No payment channels configured yet for this college.
                    </td>
                  </tr>
                ) : (
                  data?.channels.map((ch) => (
                    <tr key={ch.channel_id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 items-center justify-center rounded-lg bg-[#f8fafc] text-[#64748b]">
                            {ch.category === "payroll" ? (
                              <Wallet className="size-4" aria-hidden />
                            ) : (
                              <CreditCard className="size-4" aria-hidden />
                            )}
                          </span>
                          <div>
                            <p className="font-medium text-[#0f172a]">{ch.name}</p>
                            <p className="text-xs text-[#94a3b8]">
                              {CATEGORY_LABELS[ch.category] ?? ch.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#334155]">{ch.provider_label}</td>
                      <td className="px-5 py-3 text-[#64748b]">{ch.environment ?? "—"}</td>
                      <td className="px-5 py-3">
                        <DotPill label={ch.status_label} tone={toneToPill(ch.status_tone)} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">
                        {ch.last_activity_label ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Billing activity</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Platform invoices, gateway payments, and student fee attempts — click a row for full details.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              <tr>
                {["When", "Description", "Amount", "Method", "Provider", "Status"].map((h) => (
                  <th key={h} className="px-5 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6">
                    <Shimmer className="h-6 w-full" />
                  </td>
                </tr>
              ) : (data?.activities ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#64748b]">
                    No billing transactions recorded yet.
                  </td>
                </tr>
              ) : (
                data?.activities.map((row) => (
                  <tr
                    key={`${row.activity_type}:${row.activity_id}`}
                    className="cursor-pointer hover:bg-[#f8fafc]"
                    onClick={() => setSelected(row)}
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.occurred_at_display}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#0f172a]">{row.title}</p>
                      {row.subtitle ? <p className="text-xs text-[#94a3b8]">{row.subtitle}</p> : null}
                    </td>
                    <td className="px-5 py-3 font-medium tabular-nums text-[#334155]">{row.amount_display}</td>
                    <td className="px-5 py-3 text-[#64748b]">{row.method_label}</td>
                    <td className="px-5 py-3 text-[#64748b]">{row.provider_label}</td>
                    <td className="px-5 py-3">
                      <DotPill label={row.status_label} tone={toneToPill(row.status_tone)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TenantBillingDetailDialog
        open={selected !== null}
        tenantId={tenantId}
        activity={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}