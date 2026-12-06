"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";

import { fetchPlatformDashboardPage } from "@/features/super-admin/api/platform-dashboard-page";
import { normalizePlatformDashboardPage } from "@/features/super-admin/api/normalize-platform-dashboard-page";
import { DashboardFiltersBar } from "@/features/super-admin/components/dashboard/dashboard-filters-bar";
import { DashboardPageSkeleton } from "@/features/super-admin/components/dashboard/dashboard-page-skeleton";
import { DashboardPageView } from "@/features/super-admin/components/dashboard/dashboard-page-view";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import {
  defaultDashboardFilters,
  type DashboardAppliedFilters,
} from "@/features/super-admin/types/dashboard-filters";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";

function greetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function PlatformDashboardScreen() {
  const { data: user } = useCurrentUser();
  const [filters, setFilters] = useState<DashboardAppliedFilters>(defaultDashboardFilters);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.dashboardPage(filters),
    queryFn: () => fetchPlatformDashboardPage(filters),
  });

  const page = useMemo(
    () => (data ? normalizePlatformDashboardPage(data) : null),
    [data],
  );

  const showSkeleton = isLoading || (isFetching && !data);

  const greetingName = user?.full_name?.split(/\s+/)?.[0] ?? "there";
  const institutionCount = page?.institution_count;

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-2xl lg:text-[26px]">
            {greetingPrefix()}, {greetingName}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#64748b]">
            {institutionCount != null
              ? `Here is how the College ERP platform is performing across ${institutionCount.toLocaleString()} institutions today.`
              : "Here is how the College ERP platform is performing across tenants, revenue, and operations."}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            variant="outline"
            type="button"
            className="h-10 w-full border-[#e8ecf2] sm:h-[38px] sm:w-auto"
          >
            Export report
          </Button>
          <Link
            href="/tenants"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8] sm:h-[38px] sm:w-auto"
          >
            Register college
          </Link>
        </div>
      </div>

      <DashboardFiltersBar
        applied={filters}
        options={
          page?.filter_options ?? {
            period_months: [3, 6, 12],
            growth_years: [new Date().getFullYear()],
            plans: [],
            tenant_statuses: [],
            regions: [],
            institution_types: [],
          }
        }
        onChange={setFilters}
      />

      {isError ? (
        <ExportErrorBlock error={error} onRetry={() => void refetch()} />
      ) : null}

      {showSkeleton ? <DashboardPageSkeleton /> : null}

      {page && !showSkeleton ? (
        <DashboardPageView
          data={page}
          growthYear={filters.growth_year ?? page.applied_filters.growth_year ?? new Date().getFullYear()}
          growthYearOptions={
            page.filter_options.growth_years?.length
              ? page.filter_options.growth_years
              : [new Date().getFullYear()]
          }
          onGrowthYearChange={(growth_year) => setFilters((prev) => ({ ...prev, growth_year }))}
          mrrMonths={filters.months}
          mrrMonthOptions={
            page.filter_options.period_months?.length
              ? page.filter_options.period_months
              : [3, 6, 12]
          }
          onMrrMonthsChange={(months) => setFilters((prev) => ({ ...prev, months }))}
        />
      ) : null}
    </div>
  );
}

function ExportErrorBlock({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message = error instanceof Error ? error.message : "Could not load dashboard.";
  return (
    <div className={`${saShell.card} border-[#fecaca] bg-[#fef2f2] p-4`}>
      <p className="text-sm font-medium text-[#991b1b]">{message}</p>
      <Button type="button" variant="outline" className="mt-3 h-8" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}