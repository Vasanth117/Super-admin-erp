"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchTenantUsagePage } from "@/features/super-admin/api/tenant-usage-page";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { TenantDetailActiveUsersChart } from "@/features/super-admin/components/tenants/tenant-detail-active-users-chart";
import { StorageUsageBar } from "@/features/super-admin/components/tenants/storage-usage-bar";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TONE_DOT: Record<string, string> = {
  blue: "bg-[#2563eb]",
  green: "bg-[#16a34a]",
  orange: "bg-[#ea580c]",
};

const CATEGORY_LABEL: Record<string, string> = {
  lifecycle: "Lifecycle",
  subscription: "Subscription",
  payment: "Payment",
};

export function TenantDetailUsagePanel({ tenantId }: { tenantId: string }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantUsagePage(tenantId),
    queryFn: () => fetchTenantUsagePage(tenantId),
  });

  if (isError) {
    return (
      <div className={cn(saShell.card, "px-6 py-10 text-center text-sm text-[#64748b]")}>
        Could not load usage data.
        <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && !data
          ? [1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className={cn(saShell.card, "px-4 py-3")}>
                <Shimmer className="h-3 w-24" variant="muted" />
                <Shimmer className="mt-2 h-5 w-32" />
              </div>
            ))
          : data?.milestones.map((m) => (
              <div key={m.key} className={cn(saShell.card, "px-4 py-3")}>
                <p className="text-[11px] font-medium text-[#94a3b8]">{m.label}</p>
                <p className="mt-0.5 text-sm font-semibold text-[#0f172a]">{m.display_value}</p>
                {m.subtitle ? <p className="mt-0.5 text-xs text-[#64748b]">{m.subtitle}</p> : null}
              </div>
            ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TenantDetailActiveUsersChart series={data?.active_users} />
          <div className={cn(saShell.card, "overflow-hidden")}>
            <div className="border-b border-[#f1f5f9] px-5 py-4">
              <h2 className="text-[15px] font-semibold text-[#0f172a]">Plan limits & consumption</h2>
              <p className="mt-0.5 text-xs text-[#64748b]">Students, storage, API, and SMS against entitlements</p>
            </div>
            <ul className="space-y-4 p-5">
              {isLoading ? (
                <Shimmer className="h-10 w-full" />
              ) : (data?.meters ?? []).length === 0 ? (
                <li className="text-sm text-[#64748b]">No usage meters for this tenant yet.</li>
              ) : (
                data?.meters.map((row) => (
                  <li key={row.key}>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#334155]">
                        {row.label} · {row.detail}
                      </span>
                      <span className="tabular-nums text-[#64748b]">{row.percent}%</span>
                    </div>
                    <div className="mt-2">
                      <StorageUsageBar percent={row.percent} tone={row.tone} />
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Usage timeline</h2>
            <p className="mt-0.5 text-xs text-[#64748b]">When the tenant started, plan changes, and payments</p>
          </div>
          <ul className="max-h-[520px] overflow-y-auto px-5 py-4">
            {isLoading ? (
              <Shimmer className="h-16 w-full" />
            ) : (data?.timeline ?? []).length === 0 ? (
              <li className="text-sm text-[#64748b]">No timeline events yet.</li>
            ) : (
              data?.timeline.map((item) => (
                <li key={item.id} className="relative border-l border-[#e2e8f0] py-3 pl-4 last:pb-0">
                  <span
                    className={cn(
                      "absolute -left-[5px] top-4 size-2 rounded-full",
                      TONE_DOT[item.tone] ?? "bg-[#94a3b8]",
                    )}
                    aria-hidden
                  />
                  <div className="flex gap-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#94a3b8]">
                        {CATEGORY_LABEL[item.category] ?? item.category}
                      </p>
                      <p className="font-medium text-[#0f172a]">{item.headline}</p>
                      {item.detail ? <p className="mt-0.5 text-xs text-[#64748b]">{item.detail}</p> : null}
                    </div>
                    <span className="shrink-0 text-right text-[11px] leading-snug text-[#94a3b8]">
                      {item.occurred_at_display}
                    </span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Module usage</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              <tr>
                {["Module", "Usage", "Limit", "Fill"].map((h) => (
                  <th key={h} className="px-5 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-6">
                    <Shimmer className="h-6 w-full" />
                  </td>
                </tr>
              ) : (data?.module_usage ?? []).length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-[#64748b]">
                    No module usage data.
                  </td>
                </tr>
              ) : (
                data?.module_usage.map((row) => (
                  <tr key={row.module_key}>
                    <td className="px-5 py-3 font-medium text-[#0f172a]">{row.label}</td>
                    <td className="px-5 py-3 text-[#334155]">{row.usage_display}</td>
                    <td className="px-5 py-3 text-[#64748b]">{row.limit_display}</td>
                    <td className="px-5 py-3 tabular-nums text-[#64748b]">
                      {row.percent != null ? `${row.percent}%` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(data?.recorded_metrics.length ?? 0) > 0 ? (
        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Recorded usage metrics</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              <tr>
                {["Metric", "Value", "Period"].map((h) => (
                  <th key={h} className="px-5 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {data?.recorded_metrics.map((row) => (
                <tr key={`${row.metric_key}-${row.period_display}`}>
                  <td className="px-5 py-3 text-[#0f172a]">{row.label}</td>
                  <td className="px-5 py-3 font-medium tabular-nums">{row.value_display}</td>
                  <td className="px-5 py-3 text-[#64748b]">{row.period_display}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}