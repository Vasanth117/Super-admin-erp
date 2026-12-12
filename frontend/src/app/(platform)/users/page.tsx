import { Suspense } from "react";

import { PlatformUsersScreen } from "@/features/super-admin/components/users/platform-users-screen";
import { PlatformUsersPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";

export default function PlatformUsersPage() {
  return (
    <Suspense fallback={<PlatformUsersPageSkeleton />}>
      <PlatformUsersScreen />
    </Suspense>
  );
}