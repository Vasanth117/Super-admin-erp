"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { fetchPlansAnalyticsPage } from "@/features/super-admin/api/plans-page";
import {
  planChartColor,
  planDisplayLabel,
  sortedPlanEntries,
} from "@/features/super-admin/components/dashboard/dashboard-plan-chart";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function buildDonutStops(
  segments: { share_percent: number; tone: string; plan_code: string }[],
): string[] {
  let acc = 0;
  return segments.map((seg, idx) => {
    const pct = Math.max(0, seg.share_percent);
    const start = acc;
    acc += pct;
    return `${planChartColor(seg.tone || seg.plan_code, idx)} ${start}% ${acc}%`;
  });
}

export function PlansAnalyticsScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.plansAnalyticsPage(),
    queryFn: fetchPlansAnalyticsPage,
  });

  const quarterMax = useMemo(
    () =>
      Math.max(
        1,
        ...(data?.subscribers_by_quarter.map((q) => Object.values(q.segments).reduce((a, b) => a + b, 0)) ?? [1]),
      ),
    [data?.subscribers_by_quarter],
  );

  const hasQuarterData = useMemo(
    () => (data?.subscribers_by_quarter ?? []).some((q) => Object.values(q.segments).some((n) => n > 0)),
    [data?.subscribers_by_quarter],
  );

  const segments = data?.arr_segments ?? [];
  const donutStops = useMemo(() => buildDonutStops(segments), [segments]);
  const arrTitle = data?.arr_chart_mode === "subscribers" ? "Subscribers by plan" : "ARR by plan";

  if (isLoading && !data) return <Shimmer className="h-[520px] w-full rounded-xl" />;

  return (
    <div className="min-w-0 space-y-5">
      <Link href="/plans" className="text-sm font-medium text-[#2563eb] hover:underline">
        ← Subscription plans
      </Link>
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Plan analytics</h1>
        <p className="mt-1 text-sm text-[#64748b]">KPIs, subscriber trends, and revenue mix from live subscription data.</p>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Failed to load analytics"}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      {data?.kpis?.length ? (
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {data.kpis.map((kpi) => (
            <PlatformKpiCard key={kpi.key} kpi={kpi} />
          ))}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Subscribers by plan</h2>
          <p className="mt-1 text-xs text-[#64748b]">New colleges per rolling quarter (last four windows).</p>
          {!hasQuarterData ? (
            <p className="mt-10 text-center text-sm text-[#64748b]">No new subscriptions in these periods yet.</p>
          ) : (
            <div className="mt-6 flex h-48 items-end justify-between gap-3">
              {(data?.subscribers_by_quarter ?? []).map((q) => {
                const total = Object.values(q.segments).reduce((a, b) => a + b, 0);
                const entries = sortedPlanEntries(q.segments).filter(([, count]) => count > 0);
                const columnScale = total > 0 ? (total / quarterMax) * 100 : 0;
                return (
                  <div key={q.label} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full max-w-[72px] flex-1 flex-col justify-end">
                      <div
                        className="flex w-full flex-col justify-end overflow-hidden rounded-md border border-[#e2e8f0]"
                        style={{ height: `${columnScale}%`, minHeight: total > 0 ? "8px" : 0 }}
                      >
                        {entries.map(([code, count], idx) => {
                          const h = total > 0 ? (count / total) * 100 : 0;
                          return (
                            <div
                              key={code}
                              style={{
                                height: `${h}%`,
                                minHeight: h > 0 ? "2px" : 0,
                                backgroundColor: planChartColor(code, idx),
                              }}
                              title={`${planDisplayLabel(code)}: ${count}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <span className="text-xs text-[#64748b]">{q.label}</span>
                    <span className="text-[10px] font-medium text-[#94a3b8]">{total > 0 ? total : "—"}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">{arrTitle}</h2>
          <p className="mt-1 text-xs text-[#64748b]">{data?.arr_chart_caption ?? "Plan mix for active and trial colleges"}</p>
          {segments.length === 0 ? (
            <p className="mt-10 text-center text-sm text-[#64748b]">
              No active or trial subscriptions yet. ARR and mix appear when colleges subscribe to plans.
            </p>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div
                className="relative size-[148px] shrink-0 rounded-full"
                style={{
                  background: donutStops.length ? `conic-gradient(${donutStops.join(", ")})` : "#e2e8f0",
                }}
              >
                <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-white px-1 text-center">
                  <p className="text-sm font-bold leading-tight text-[#0f172a] sm:text-base">
                    {data?.arr_total_display ?? "—"}
                  </p>
                  <p className="text-[10px] text-[#64748b]">{data?.arr_chart_mode === "subscribers" ? "Active" : "ARR"}</p>
                </div>
              </div>
              <ul className="min-w-0 flex-1 space-y-3">
                {segments.map((seg, idx) => (
                  <li key={seg.plan_code} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2 text-[#334155]">
                      <span
                        className="size-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: planChartColor(seg.tone || seg.plan_code, idx) }}
                      />
                      <span className="truncate">{seg.plan_label}</span>
                    </span>
                    <span className="shrink-0 text-[#64748b]">
                      {seg.amount_display} · {seg.share_percent}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}