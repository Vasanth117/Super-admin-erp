"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { fetchAnalyticsBiPage } from "@/features/super-admin/api/analytics-bi-page";
import { AnalyticsBiPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskOutlineButtonClass, helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { analyticsBiPageKey } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COHORT_STROKE: Record<string, string> = {
  blue: "#2563eb",
  emerald: "#10b981",
  amber: "#f59e0b",
};

function CohortChart({
  xLabels,
  series,
}: {
  xLabels: string[];
  series: import("@/features/super-admin/types/platform-analytics-bi-page").AnalyticsCohortSeries[];
}) {
  const width = 320;
  const height = 160;
  const pad = 24;
  const maxY = 100;

  function pathFor(points: { month_label: string; value_percent: number }[]) {
    if (!points.length) return "";
    return points
      .map((pt, idx) => {
        const x = pad + (idx / Math.max(points.length - 1, 1)) * (width - pad * 2);
        const y = height - pad - (pt.value_percent / maxY) * (height - pad * 2);
        return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 text-xs text-[#64748b]">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: COHORT_STROKE[s.tone] ?? "#2563eb" }} />
            {s.label}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-40 w-full">
        {series.map((s) => (
          <path
            key={s.label}
            d={pathFor(s.points)}
            fill="none"
            stroke={COHORT_STROKE[s.tone] ?? "#2563eb"}
            strokeWidth={2}
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-6 text-[10px] text-[#94a3b8]">
        {xLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsBiPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fiscalYear = searchParams.get("fiscal_year") ?? undefined;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: analyticsBiPageKey(fiscalYear),
    queryFn: () => fetchAnalyticsBiPage(fiscalYear),
    meta: { suppressErrorModal: true },
  });

  function setFiscalYear(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("fiscal_year", value);
    router.push(`/analytics?${params.toString()}`);
  }

  if (isLoading && !data) return <AnalyticsBiPageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Business intelligence</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load analytics."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const arrMax = data?.arr_y_max_crore ?? 2.5;

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Business intelligence"}
        subtitle={data?.page_subtitle}
        actions={
          <>
            <div className="relative">
              <select
                className="h-10 cursor-pointer appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-3 pr-9 text-sm font-medium text-[#2563eb] shadow-sm"
                value={data?.active_fiscal_year}
                onChange={(e) => setFiscalYear(e.target.value)}
                aria-label="Fiscal year"
              >
                {(data?.fiscal_year_options ?? []).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#2563eb]" />
            </div>
            {data?.can_export ? (
              <Button type="button" variant="outline" className={helpdeskOutlineButtonClass}>
                Export
              </Button>
            ) : null}
            {data?.can_new_report ? (
              <Button type="button" className={helpdeskPrimaryButtonClass}>
                New report
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-5">
        {(data?.kpi_cards ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={kpi} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={cn(saShell.card, "p-5")}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0f172a]">{data?.arr_chart_title}</h2>
            <div className="flex gap-3 text-xs text-[#64748b]">
              <span className="inline-flex items-center gap-1">
                <span className="size-2.5 rounded-sm bg-[#2563eb]" />
                {data?.arr_legend[0]}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="size-2.5 rounded-sm bg-[#8b5cf6]" />
                {data?.arr_legend[1]}
              </span>
            </div>
          </div>
          <div className="mt-6 flex h-52 items-end justify-between gap-1 sm:gap-2">
            {(data?.arr_by_quarter ?? []).map((bar) => {
              const total = bar.new_crore + bar.expansion_crore;
              const scale = total > 0 ? (total / arrMax) * 100 : 0;
              const newPct = total > 0 ? (bar.new_crore / total) * 100 : 0;
              const expPct = total > 0 ? (bar.expansion_crore / total) * 100 : 0;
              return (
                <div key={bar.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex w-full max-w-[52px] flex-1 flex-col justify-end">
                    <div
                      className="flex w-full flex-col justify-end overflow-hidden rounded-sm"
                      style={{ height: `${scale}%`, minHeight: total > 0 ? 6 : 0 }}
                    >
                      {expPct > 0 ? (
                        <div className="w-full bg-[#8b5cf6]" style={{ height: `${expPct}%`, minHeight: 2 }} />
                      ) : null}
                      {newPct > 0 ? (
                        <div className="w-full bg-[#2563eb]" style={{ height: `${newPct}%`, minHeight: 2 }} />
                      ) : null}
                    </div>
                  </div>
                  <span className="text-[10px] text-[#64748b] sm:text-xs">{bar.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-[#94a3b8]">
            <span>₹0</span>
            <span>₹{(arrMax / 2).toFixed(1)}Cr</span>
            <span>₹{arrMax.toFixed(1)}Cr</span>
          </div>
        </section>

        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">{data?.funnel_title}</h2>
          <ul className="mt-4 space-y-3">
            {(data?.funnel_steps ?? []).map((step) => (
              <li key={step.key}>
                <div className="flex items-center gap-3">
                  <span className="min-w-[88px] text-sm text-[#64748b]">{step.label}</span>
                  <span className="inline-flex min-w-[3rem] items-center justify-center rounded-lg bg-[#eff6ff] px-2.5 py-1 text-sm font-semibold text-[#1d4ed8]">
                    {step.count}
                  </span>
                  {step.conversion_label ? (
                    <span className="text-xs text-[#2563eb]">{step.conversion_label}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">{data?.revenue_by_state_title}</h2>
          <ul className="mt-5 space-y-4">
            {(data?.revenue_by_state ?? []).map((row) => (
              <li key={row.state}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-[#0f172a]">{row.state}</span>
                  <span className="text-[#64748b]">{row.amount_label}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e2e8f0]">
                  <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${row.share_percent}%` }} />
                </div>
              </li>
            ))}
            {!data?.revenue_by_state.length ? (
              <p className="text-sm text-[#64748b]">No regional revenue breakdown yet.</p>
            ) : null}
          </ul>
        </section>

        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">{data?.cohort_title}</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">{data?.cohort_subtitle}</p>
          <div className="mt-4">
            <CohortChart xLabels={data?.cohort_x_labels ?? []} series={data?.cohort_series ?? []} />
          </div>
        </section>
      </div>
    </div>
  );
}