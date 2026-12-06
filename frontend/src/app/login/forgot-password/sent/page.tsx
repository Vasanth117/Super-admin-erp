import { Suspense } from "react";

import { SuperAdminResetInboxPanel } from "@/features/super-admin/components/auth/super-admin-reset-inbox-panel";

export default function ForgotPasswordSentPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminResetInboxPanel />
    </Suspense>
  );
}