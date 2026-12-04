"use client";

import type { ReactNode } from "react";

import { SuperAdminSidebar } from "@/features/super-admin/components/layout/super-admin-sidebar";
import { SuperAdminTopbar } from "@/features/super-admin/components/layout/super-admin-topbar";

export function SuperAdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <SuperAdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <SuperAdminTopbar />
        <main className="flex-1 overflow-auto bg-[#f8fafc] px-8 py-7">{children}</main>
      </div>
    </div>
  );
}