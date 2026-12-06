import { Suspense } from "react";

import { SuperAdminInviteAcceptForm } from "@/features/super-admin/components/auth/super-admin-invite-accept-form";

export default function InviteAcceptPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminInviteAcceptForm />
    </Suspense>
  );
}