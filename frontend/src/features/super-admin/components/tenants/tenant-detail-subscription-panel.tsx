"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { fetchTenantSubscriptionPage } from "@/features/super-admin/api/tenant-subscription-page";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function toneToPill(tone: string): "active" | "warning" | "muted" | "error" | "paid" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  if (tone === "paid") return "paid";
  return "muted";
}

function DetailRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-3 border-b border-[#f1f5f9] py-2.5 text-sm last:border-0">
      <dt className="text-[#64748b]">{label}</dt>
      <dd className="text-right font-medium text-[#0f172a]">{children ?? value ?? "—"}</dd>
    </div>
  );
}

export function TenantDetailSubscriptionPanel({ tenantId }: { tenantId: string }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantSubscriptionPage(tenantId),
    queryFn: () => fetchTenantSubscriptionPage(tenantId),
  });

  const entitlementsHref = `/entitlements?tenant_id=${encodeURIComponent(tenantId)}`;
  const o = data?.overview;

  if (isError) {
    return (
      <div className={cn(saShell.card, "px-6 py-10 text-center text-sm text-[#64748b]")}>
        Could not load subscription.
        <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[#64748b]">Commercial subscription, entitlements, and billing period for this college.</p>
        <Link
          href={entitlementsHref}
          className="inline-flex h-9 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8]"
        >
          Manage entitlements
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cn(saShell.card, "p-5")}>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Plan & status</h2>
          {isLoading || !o ? (
            <Shimmer className="mt-4 h-32 w-full" />
          ) : (
            <dl className="mt-3">
              <DetailRow label="Plan">
                {o.plan_label ? <DotPill label={o.plan_label} tone={o.plan_tone === "enterprise" ? "plan" : o.plan_tone as "active"} variant="plan" /> : "—"}
              </DetailRow>
              <DetailRow label="Tier" value={o.plan_tier?.replace("_", " ") ?? "—"} />
              <DetailRow label="Status">
                <DotPill label={o.status_label} tone={toneToPill(o.status_tone)} />
              </DetailRow>
              <DetailRow label="List price" value={o.price_display} />
              <DetailRow label="Billing cycle" value={o.billing_cycle} />
              <DetailRow label="Contract / MRR" value={o.contract_value_display} />
              <DetailRow label="Subscription ID" value={o.subscription_id} />
              <DetailRow label="Billing customer ref" value={o.external_customer_ref} />
            </dl>
          )}
        </div>

        <div className={cn(saShell.card, "p-5")}>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Renewal & payments</h2>
          {isLoading || !o ? (
            <Shimmer className="mt-4 h-32 w-full" />
          ) : (
            <dl className="mt-3">
              <DetailRow label="Current period start" value={o.period_start_display} />
              <DetailRow label="Current period end" value={o.period_end_display} />
              <DetailRow label="Renewal date" value={o.renewal_display} />
              <DetailRow label="Trial ends" value={o.trial_ends_display} />
              <DetailRow label="Auto-renew">
                <span
                  className={cn(
                    "inline-flex h-6 w-11 items-center rounded-full p-0.5",
                    o.auto_renew ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
                  )}
                  aria-hidden
                >
                  <span
                    className={cn(
                      "size-5 rounded-full bg-white shadow-sm",
                      o.auto_renew ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </span>
              </DetailRow>
              <DetailRow label="Cancels at period end" value={o.cancel_at_period_end ? "Yes" : "No"} />
              <DetailRow label="Payment status">
                <DotPill label={o.payment_status_label} tone={toneToPill(o.payment_status_tone)} />
              </DetailRow>
            </dl>
          )}
        </div>
      </div>

      {data?.contract ? (
        <div className={cn(saShell.card, "p-5")}>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Commercial contract</h2>
          <dl className="mt-3 grid gap-0 sm:grid-cols-2 sm:gap-x-8">
            <DetailRow label="Contract #" value={data.contract.contract_number} />
            <DetailRow label="Status" value={data.contract.status_label} />
            <DetailRow label="Value" value={data.contract.contract_value_display} />
            <DetailRow label="Start" value={data.contract.start_display} />
            <DetailRow label="End" value={data.contract.end_display} />
            <DetailRow label="Billing terms" value={data.contract.billing_terms} />
            <DetailRow label="Payment terms" value={data.contract.payment_terms} />
            <DetailRow label="Renewal terms" value={data.contract.renewal_terms} />
          </dl>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Plan limits</h2>
          </div>
          <ul className="divide-y divide-[#f1f5f9] px-5 py-2">
            {(data?.limits ?? []).length === 0 ? (
              <li className="py-6 text-sm text-[#64748b]">No limits on file for this plan.</li>
            ) : (
              data?.limits.map((row) => (
                <li key={row.key} className="flex justify-between py-2.5 text-sm">
                  <span className="text-[#64748b]">{row.label}</span>
                  <span className="font-medium tabular-nums text-[#0f172a]">{row.display_value}</span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Included modules</h2>
          </div>
          <ul className="flex flex-wrap gap-2 px-5 py-4">
            {(data?.modules ?? []).length === 0 ? (
              <li className="text-sm text-[#64748b]">No modules listed.</li>
            ) : (
              data?.modules.map((m) => (
                <li
                  key={m.module_key}
                  className="rounded-full bg-[#f1f5f9] px-3 py-1 text-xs font-medium text-[#334155]"
                >
                  {m.label}
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {(data?.addons.length ?? 0) > 0 ? (
        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Add-ons</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              <tr>
                {["Add-on", "Qty", "From", "To"].map((h) => (
                  <th key={h} className="px-5 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {data?.addons.map((a) => (
                <tr key={`${a.addon_code}-${a.effective_from_display}`}>
                  <td className="px-5 py-3 font-medium">{a.addon_code}</td>
                  <td className="px-5 py-3">{a.quantity}</td>
                  <td className="px-5 py-3 text-[#64748b]">{a.effective_from_display}</td>
                  <td className="px-5 py-3 text-[#64748b]">{a.effective_to_display ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Plan change history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
                <tr>
                  {["When", "Change", "Plans", "By"].map((h) => (
                    <th key={h} className="px-5 py-2.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {(data?.history ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-[#64748b]">
                      No subscription changes recorded.
                    </td>
                  </tr>
                ) : (
                  data?.history.map((row) => (
                    <tr key={row.id}>
                      <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.created_at_display}</td>
                      <td className="px-5 py-3 font-medium">{row.change_label}</td>
                      <td className="px-5 py-3 text-[#334155]">
                        {row.from_plan ?? "—"} → {row.to_plan ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-[#64748b]">{row.actor_name ?? "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="border-b border-[#f1f5f9] px-5 py-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Subscription invoices</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
                <tr>
                  {["Period", "Amount", "Status", "Created"].map((h) => (
                    <th key={h} className="px-5 py-2.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {(data?.invoices ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-[#64748b]">
                      No subscription invoices yet.
                    </td>
                  </tr>
                ) : (
                  data?.invoices.map((row) => (
                    <tr key={row.invoice_id}>
                      <td className="px-5 py-3 text-[#334155]">{row.period_display}</td>
                      <td className="px-5 py-3 font-medium tabular-nums">{row.amount_display}</td>
                      <td className="px-5 py-3">
                        <DotPill label={row.status_label} tone={toneToPill(row.status_tone)} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.created_at_display}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}