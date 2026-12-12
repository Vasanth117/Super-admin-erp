import { Suspense } from "react";

import { BillingListScreen } from "@/features/super-admin/components/billing/billing-list-screen";
import { BillingListPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";

export default function BillingPage() {
  return (
    <Suspense fallback={<BillingListPageSkeleton />}>
      <BillingListScreen />
    </Suspense>
  );
}