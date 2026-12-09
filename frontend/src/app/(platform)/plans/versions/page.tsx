import { Suspense } from "react";

import { PlansVersionsHubScreen } from "@/features/super-admin/components/plans/plans-versions-hub-screen";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export default function PlansVersionsHubPage() {
  return (
    <Suspense fallback={<Shimmer className="h-[400px] w-full rounded-xl" />}>
      <PlansVersionsHubScreen />
    </Suspense>
  );
}