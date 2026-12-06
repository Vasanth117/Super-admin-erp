import { Suspense } from "react";

import { SuperAdminNewPasswordForm } from "@/features/super-admin/components/auth/super-admin-new-password-form";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminNewPasswordForm />
    </Suspense>
  );
}