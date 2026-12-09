"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { fetchPlansPage } from "@/features/super-admin/api/plans-page";
import { PlansAllModal } from "@/features/super-admin/components/plans/plans-all-modal";
import { PlansComparisonCellView } from "@/features/super-admin/components/plans/plans-comparison-cell";
import { PlansPlanCardView } from "@/features/super-admin/components/plans/plans-plan-card";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { planDisplayLabel } from "@/features/super-admin/components/dashboard/dashboard-plan-chart";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PlansListScreen() {
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");
  const [allPlansOpen, setAllPlansOpen] = useState(false);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.plansPage(billing, 4),
    queryFn: () => fetchPlansPage(billing, 4),
  });

  if (isLoading && !data) return <Shimmer className="h-[520px] w-full rounded-xl" />;

  const total = data?.controls?.plans_total ?? data?.plans.length ?? 0;
  const showViewAll = total > (data?.plans.length ?? 0);

  return (
    <div className="min-w-0 space-y-6">
      <PlansAllModal
        open={allPlansOpen}
        billing={billing}
        total={total}
        onClose={() => setAllPlansOpen(false)}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-6">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Subscription plans</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64748b]">
            Plans define price, limits and included modules. Changes create a new version; existing subscribers keep
            their version until renewal.
          </p>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center justify-start gap-2 overflow-x-auto lg:justify-end">
          <Link
            href="/plans/analytics"
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Plan analytics
          </Link>
          <Link
            href="/plans/versions"
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Version history
          </Link>
          <Link
            href="/plans/new"
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            Create plan
          </Link>
        </div>
      </div>

      <div className="inline-flex rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-0.5">
        {(["annual", "monthly"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setBilling(mode)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold capitalize",
              billing === mode ? "bg-white text-[#0f172a] shadow-sm" : "text-[#64748b]",
            )}
          >
            {mode === "annual" ? "Annual pricing" : "Monthly pricing"}
          </button>
        ))}
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load plans."}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[#64748b]">
          Showing {data?.plans.length ?? 0} of {total} plans
        </p>
        {showViewAll ? (
          <button
            type="button"
            onClick={() => setAllPlansOpen(true)}
            className="text-sm font-semibold text-[#2563eb] hover:underline"
          >
            View all
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        {data?.plans.map((plan) => (
          <PlansPlanCardView key={plan.plan_id} plan={plan} />
        ))}
      </div>

      {data && data.comparison_rows.length > 0 ? (
        <div className={cn(saShell.card, "overflow-x-auto")}>
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
              <tr>
                <th className="px-4 py-3">Capability</th>
                {data.comparison_columns.map((code) => (
                  <th key={code} className="px-4 py-3 text-center">
                    {planDisplayLabel(code)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {data.comparison_rows.map((row) => (
                <tr key={row.key}>
                  <td className="px-4 py-3 font-medium text-[#334155]">{row.label}</td>
                  {data.comparison_columns.map((code) => (
                    <td key={`${row.key}-${code}`} className="px-4 py-3 text-center">
                      <PlansComparisonCellView cell={row.cells[code] ?? { kind: "cross", text: null }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}