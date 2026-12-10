"use client";

import type { ReactNode } from "react";

import { SuperAdminAuthGate } from "@/features/super-admin/components/layout/super-admin-auth-gate";
import { SuperAdminShell } from "@/features/super-admin/components/layout/super-admin-shell";
import { PlatformErrorProvider } from "@/features/super-admin/components/shared/platform-error-provider";

export function SuperAdminProviders({ children }: { children: ReactNode }) {
  return (
    <PlatformErrorProvider>
      <SuperAdminAuthGate>
        <SuperAdminShell>{children}</SuperAdminShell>
      </SuperAdminAuthGate>
    </PlatformErrorProvider>
  );
}