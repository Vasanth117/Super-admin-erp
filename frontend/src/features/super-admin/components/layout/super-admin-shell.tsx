"use client";

import { useEffect, type ReactNode } from "react";

import { SuperAdminSidebar } from "@/features/super-admin/components/layout/super-admin-sidebar";
import { SuperAdminSidebarProvider } from "@/features/super-admin/components/layout/super-admin-sidebar-context";
import { hydrateSuperAdminDemoViewSession } from "@/features/super-admin/lib/super-admin-demo-mode";

export function SuperAdminShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateSuperAdminDemoViewSession();
  }, []);

  return (
    <SuperAdminSidebarProvider>
      <div className="flex min-h-screen bg-white">
        <SuperAdminSidebar />
        <main className="min-w-0 flex-1 overflow-auto bg-[#f8fafc] px-8 py-7">
          {children}
        </main>
      </div>
    </SuperAdminSidebarProvider>
  );
}