"use client";

import {
  Shimmer,
  SkeletonCard,
  SkeletonKpiCard,
  SkeletonTableCard,
} from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { SkeletonPageHeader } from "@/features/super-admin/components/shared/platform-page-skeletons";

export function TenantsPageSkeleton() {
  return (
    <div className="space-y-5" aria-busy aria-label="Loading colleges">
      <SkeletonPageHeader actionCount={2} />

      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonKpiCard key={i} index={i} />
        ))}
      </div>

      <SkeletonCard className="px-4 py-3">
        <TabsRowShimmer />
      </SkeletonCard>

      <SkeletonCard className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Shimmer className="h-10 w-full flex-1 rounded-lg" />
          <ToolbarFiltersShimmer />
        </div>
      </SkeletonCard>

      <SkeletonTableCard rows={8} />
    </div>
  );
}

function TabsRowShimmer() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-1">
      {Array.from({ length: 6 }).map((_, i) => (
        <Shimmer key={i} className="h-4 w-20 shrink-0" variant="muted" delayMs={i * 40} />
      ))}
    </div>
  );
}

function ToolbarFiltersShimmer() {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <Shimmer key={i} className="h-10 w-[100px] rounded-lg" delayMs={50 + i * 30} />
      ))}
    </div>
  );
}