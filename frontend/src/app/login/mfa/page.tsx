import { Suspense } from "react";

import { SuperAdminMfaForm } from "@/features/super-admin/components/auth/super-admin-mfa-form";

export default function MfaPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminMfaForm />
    </Suspense>
  );
}