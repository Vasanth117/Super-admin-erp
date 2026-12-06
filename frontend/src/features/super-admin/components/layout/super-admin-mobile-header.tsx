"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

import { useSuperAdminSidebar } from "@/features/super-admin/components/layout/super-admin-sidebar-context";
import { findNavItemForPath } from "@/features/super-admin/config/navigation";
import { Button } from "@/components/ui/button";

export function SuperAdminMobileHeader() {
  const pathname = usePathname();
  const { openMobileNav } = useSuperAdminSidebar();
  const navItem = findNavItemForPath(pathname ?? "");

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-[#e8ecf2] bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/80 lg:hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 shrink-0 text-[#334155]"
        onClick={openMobileNav}
        aria-label="Open navigation menu"
      >
        <Menu className="size-5" strokeWidth={1.75} />
      </Button>
      <p className="min-w-0 truncate text-[15px] font-semibold text-[#0f172a]">
        {navItem?.label ?? "Super Admin"}
      </p>
    </header>
  );
}