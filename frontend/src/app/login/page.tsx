import { Suspense } from "react";

import { SuperAdminLoginForm } from "@/features/super-admin/components/auth/super-admin-login-form";

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#64748b]">Loading…</p>}>
      <SuperAdminLoginForm />
    </Suspense>
  );
}