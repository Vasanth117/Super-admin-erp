import { Suspense } from "react";

import { SuperAdminForgotPasswordForm } from "@/features/super-admin/components/auth/super-admin-forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminForgotPasswordForm />
    </Suspense>
  );
}