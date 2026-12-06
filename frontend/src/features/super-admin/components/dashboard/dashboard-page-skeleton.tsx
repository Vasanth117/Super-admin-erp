"use client";

import {
  Shimmer,
  SkeletonCard,
  SkeletonChartCard,
  SkeletonKpiCard,
  SkeletonListPanel,
  SkeletonTableCard,
} from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export function DashboardPageSkeleton() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading platform dashboard"
    >
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonKpiCard key={i} index={i} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SkeletonChartCard tall />
        </div>
        <SkeletonChartCard />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SkeletonChartCard tall />
        </div>
        <SkeletonListPanel rows={5} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonChartCard />
        <SkeletonListPanel rows={6} />
        <SkeletonChartCard />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonChartCard />
        <SkeletonChartCard />
        <SkeletonChartCard />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonTableCard rows={5} />
        <SkeletonTableCard rows={5} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonListPanel rows={4} />
        <SkeletonListPanel rows={4} />
        <SkeletonListPanel rows={4} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonListPanel rows={3} />
        <SkeletonListPanel rows={3} />
        <SkeletonListPanel rows={4} />
      </div>

      <SkeletonCard className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Shimmer className="h-4 w-48" delayMs={20} />
          <div className="flex gap-2">
            <Shimmer className="h-8 w-20" variant="muted" delayMs={60} />
            <Shimmer className="h-8 w-32 rounded-lg" delayMs={100} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Shimmer className="h-[76px] rounded-xl" variant="chart" delayMs={80} />
          <Shimmer className="h-[76px] rounded-xl" variant="chart" delayMs={140} />
        </div>
      </SkeletonCard>
    </div>
  );
}