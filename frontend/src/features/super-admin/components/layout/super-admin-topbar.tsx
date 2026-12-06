"use client";

import { Bell, Search } from "lucide-react";
import { findNavItemForPath } from "@/features/super-admin/config/navigation";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePathname } from "next/navigation";

export function SuperAdminTopbar() {
  const pathname = usePathname();
  const navItem = findNavItemForPath(pathname ?? "");
  return (
    <header className={saShell.topbar}>
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <p className="truncate text-[15px] font-semibold text-[#0f172a]">
          {navItem?.label ?? "Platform"}
        </p>
        <TopbarSearch />
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 text-[#64748b]"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
        </Button>
      </div>
    </header>
  );
}

function TopbarSearch() {
  return (
    <div className="relative hidden max-w-md flex-1 lg:block">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
      <Input
        className="h-9 border-[#e8ecf2] bg-[#f8fafc] pl-9 text-sm"
        placeholder="Search colleges, invoices, tickets…"
        aria-label="Global search"
      />
    </div>
  );
}