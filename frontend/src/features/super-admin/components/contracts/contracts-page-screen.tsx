"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

import { fetchContractsPage } from "@/features/super-admin/api/contracts-page";
import { ContractsAtRiskPanel } from "@/features/super-admin/components/contracts/contracts-at-risk-panel";
import { ContractsListView } from "@/features/super-admin/components/contracts/contracts-list-view";
import { ContractsRenewalCalendar } from "@/features/super-admin/components/contracts/contracts-renewal-calendar";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { ContractsViewMode } from "@/features/super-admin/types/contracts-page";
import { cn } from "@/lib/utils";

export function ContractsPageScreen() {
  const now = useMemo(() => new Date(), []);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [view, setView] = useState<ContractsViewMode>("month");

  const { data, isLoading } = useQuery({
    queryKey: superAdminQueryKeys.contractsPage(year, month, view),
    queryFn: () => fetchContractsPage({ year, month, view }),
  });

  function shiftMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  }

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full rounded-xl" />;

  const calendar = data?.calendar;
  const monthLabel = calendar?.month_label ?? "";

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Contracts &amp; renewals</h1>
        <Link
          href="/crm"
          className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d4ed8]"
        >
          New contract
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.kpis ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={kpi} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
        <div className="space-y-4">
          <div className={cn(saShell.card, "p-5")}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-[#e2e8f0] text-[#64748b] hover:bg-[#f8fafc]"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <h2 className="text-sm font-semibold text-[#0f172a]">{monthLabel}</h2>
                <button
                  type="button"
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-[#e2e8f0] text-[#64748b] hover:bg-[#f8fafc]"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
              <div className="inline-flex rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-0.5">
                {(["month", "list"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setView(mode)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-semibold capitalize",
                      view === mode ? "bg-white text-[#0f172a] shadow-sm" : "text-[#64748b]",
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              {view === "month" && calendar ? <ContractsRenewalCalendar calendar={calendar} /> : null}
              {view === "list" ? <ContractsListView rows={data?.list_rows ?? []} /> : null}
            </div>
          </div>
        </div>
        <ContractsAtRiskPanel rows={data?.at_risk ?? []} />
      </div>
    </div>
  );
}