"use client";

import {
  Shimmer,
  SkeletonKpiCard,
  SkeletonTableCard,
} from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export function OnboardingPageSkeleton() {
  return (
    <div className="space-y-5" aria-busy aria-label="Loading onboarding">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Shimmer className="h-8 w-[160px] max-w-full" />
            <Shimmer className="h-6 w-[100px] rounded-full" variant="muted" />
          </div>
          <Shimmer className="h-4 w-[360px] max-w-full" variant="muted" />
        </div>
        <Shimmer className="h-10 w-[140px] rounded-lg" />
      </div>

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonKpiCard key={i} index={i} />
        ))}
      </div>

      <SkeletonTableCard rows={6} />
    </div>
  );
}