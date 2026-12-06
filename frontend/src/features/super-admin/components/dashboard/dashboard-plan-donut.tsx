"use client";

import {
  planChartColor,
  planDisplayLabel,
  sortedPlanEntries,
} from "@/features/super-admin/components/dashboard/dashboard-plan-chart";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

type DashboardPlanDonutProps = {
  distribution: Record<string, number>;
  total: number;
};

export function DashboardPlanDonut({ distribution, total }: DashboardPlanDonutProps) {
  const entries = sortedPlanEntries(distribution);
  let acc = 0;
  const stops = entries.map(([plan, count], index) => {
    const pct = total > 0 ? (count / total) * 100 : 0;
    const start = acc;
    acc += pct;
    return `${planChartColor(plan, index)} ${start}% ${acc}%`;
  });

  return (
    <div className={cn(saShell.card)}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">
          Subscription plan distribution
        </h2>
        <p className="mt-0.5 text-xs text-[#64748b]">
          {total > 0 ? `${total.toLocaleString()} active subscriptions` : "No active subscriptions"}
        </p>
      </div>
      <div className="flex flex-col items-center gap-5 p-5 sm:flex-row sm:items-center">
        <div
          className="relative size-[148px] shrink-0 rounded-full"
          style={{
            background:
              entries.length > 0 ? `conic-gradient(${stops.join(", ")})` : "#e2e8f0",
          }}
        >
          <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-white text-center">
            <p className="text-xl font-bold text-[#0f172a]">{total}</p>
            <p className="text-[10px] text-[#64748b]">Subscriptions</p>
          </div>
        </div>
        <ul className="min-w-0 flex-1 space-y-3">
          {entries.length === 0 ? (
            <li className="text-sm text-[#64748b]">No subscription plans assigned yet.</li>
          ) : (
            entries.map(([plan, count], index) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const color = planChartColor(plan, index);
              return (
                <li key={plan} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-[#334155]">
                    <span
                      className="size-2.5 shrink-0 rounded-[4px]"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate">{planDisplayLabel(plan)}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[#64748b]">
                    {count}{" "}
                    <span className="text-[#94a3b8]">({pct}%)</span>
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}