"use client";

import { SkeletonKpiCard, SkeletonTableCard } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { SkeletonPageHeader } from "@/features/super-admin/components/shared/platform-page-skeletons";

export function OnboardingPageSkeleton() {
  return (
    <div className="space-y-5" aria-busy aria-label="Loading onboarding">
      <SkeletonPageHeader showBadge actionCount={1} />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonKpiCard key={i} index={i} />
        ))}
      </div>

      <SkeletonTableCard rows={6} />
    </div>
  );
}