import { Suspense } from "react";

import { SuperAdminAccountLockedScreen } from "@/features/super-admin/components/auth/super-admin-auth-state-screens";

export default function AccountLockedPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminAccountLockedScreen />
    </Suspense>
  );
}