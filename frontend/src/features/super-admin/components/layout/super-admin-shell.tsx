"use client";

import { useEffect, type ReactNode } from "react";

import { SuperAdminMobileHeader } from "@/features/super-admin/components/layout/super-admin-mobile-header";
import { SuperAdminSidebar } from "@/features/super-admin/components/layout/super-admin-sidebar";
import {
  SuperAdminSidebarProvider,
  useSuperAdminSidebar,
} from "@/features/super-admin/components/layout/super-admin-sidebar-context";
import { useIsMobileNav } from "@/features/super-admin/hooks/use-media-query";
import { hydrateSuperAdminDemoViewSession } from "@/features/super-admin/lib/super-admin-demo-mode";
import { cn } from "@/lib/utils";

function MobileNavBackdrop() {
  const { mobileNavOpen, closeMobileNav } = useSuperAdminSidebar();
  const isMobileNav = useIsMobileNav();

  if (!isMobileNav || !mobileNavOpen) return null;

  return (
    <button
      type="button"
      className="fixed inset-0 z-40 bg-[#0f172a]/45 lg:hidden"
      aria-label="Close navigation menu"
      onClick={closeMobileNav}
    />
  );
}

function ShellFrame({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrateSuperAdminDemoViewSession();
  }, []);

  return (
    <div className="flex min-h-screen min-w-0 bg-white">
      <MobileNavBackdrop />
      <SuperAdminSidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <SuperAdminMobileHeader />
        <main
          className={cn(
            "min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-[#f8fafc]",
            "px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-7",
            "pb-[max(1rem,env(safe-area-inset-bottom))]",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function SuperAdminShell({ children }: { children: ReactNode }) {
  return (
    <SuperAdminSidebarProvider>
      <ShellFrame>{children}</ShellFrame>
    </SuperAdminSidebarProvider>
  );
}