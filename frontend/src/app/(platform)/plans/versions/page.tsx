import { Suspense } from "react";

import { PlansVersionsHubScreen } from "@/features/super-admin/components/plans/plans-versions-hub-screen";
import { CompactPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";

export default function PlansVersionsHubPage() {
  return (
    <Suspense fallback={<CompactPageSkeleton ariaLabel="Loading plan versions hub" withHeader />}>
      <PlansVersionsHubScreen />
    </Suspense>
  );
}