import { Suspense } from "react";

import { EntitlementsListScreen } from "@/features/super-admin/components/entitlements/entitlements-list-screen";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export default function EntitlementsPage() {
  return (
    <Suspense fallback={<Shimmer className="h-[560px] w-full rounded-xl" />}>
      <EntitlementsListScreen />
    </Suspense>
  );
}