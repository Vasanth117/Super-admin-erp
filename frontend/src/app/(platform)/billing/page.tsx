import { Suspense } from "react";

import { BillingListScreen } from "@/features/super-admin/components/billing/billing-list-screen";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export default function BillingPage() {
  return (
    <Suspense fallback={<Shimmer className="h-[640px] w-full rounded-xl" />}>
      <BillingListScreen />
    </Suspense>
  );
}