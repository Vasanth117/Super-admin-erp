"use client";

import { Bell, ChevronDown, Search } from "lucide-react";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { findNavItemForPath } from "@/features/super-admin/config/navigation";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePathname } from "next/navigation";

export function SuperAdminTopbar() {
  const pathname = usePathname();
  const navItem = findNavItemForPath(pathname ?? "");
  const { data: user } = useCurrentUser();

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
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-[#e8ecf2] bg-white py-1.5 pl-2 pr-2.5 text-left text-sm hover:bg-[#f8fafc]"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-[#2563eb] text-xs font-semibold text-white">
            {(user?.full_name?.[0] ?? user?.email?.[0] ?? "?").toUpperCase()}
          </span>
          <span className="hidden max-w-[140px] truncate font-medium text-[#0f172a] md:block">
            {user?.full_name ?? "Account"}
          </span>
          <ChevronDown className="size-4 text-[#94a3b8]" aria-hidden />
        </button>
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