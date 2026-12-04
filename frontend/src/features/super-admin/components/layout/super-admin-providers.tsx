"use client";

import type { ReactNode } from "react";

import { SuperAdminAuthGate } from "@/features/super-admin/components/layout/super-admin-auth-gate";
import { SuperAdminShell } from "@/features/super-admin/components/layout/super-admin-shell";

export function SuperAdminProviders({ children }: { children: ReactNode }) {
  return (
    <SuperAdminAuthGate>
      <SuperAdminShell>{children}</SuperAdminShell>
    </SuperAdminAuthGate>
  );
}