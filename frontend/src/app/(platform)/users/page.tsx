import { Suspense } from "react";

import { PlatformUsersScreen } from "@/features/super-admin/components/users/platform-users-screen";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";

export default function PlatformUsersPage() {
  return (
    <Suspense fallback={<Shimmer className="h-[640px] w-full rounded-xl" />}>
      <PlatformUsersScreen />
    </Suspense>
  );
}