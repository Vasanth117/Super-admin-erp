import { Suspense } from "react";

import { SuperAdminAccessDeniedScreen } from "@/features/super-admin/components/auth/super-admin-auth-state-screens";

export default function AccessDeniedPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminAccessDeniedScreen />
    </Suspense>
  );
}