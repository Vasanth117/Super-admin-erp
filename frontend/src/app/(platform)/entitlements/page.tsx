import { Suspense } from "react";

import { EntitlementsListScreen } from "@/features/super-admin/components/entitlements/entitlements-list-screen";
import { SimpleHeaderTableSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";

export default function EntitlementsPage() {
  return (
    <Suspense fallback={<SimpleHeaderTableSkeleton ariaLabel="Loading entitlements" />}>
      <EntitlementsListScreen />
    </Suspense>
  );
}