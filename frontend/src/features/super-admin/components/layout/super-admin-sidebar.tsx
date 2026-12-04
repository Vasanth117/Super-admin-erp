"use client";

import { GraduationCap, PanelLeftClose } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { superAdminNavigation } from "@/features/super-admin/config/navigation";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function SuperAdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className={saShell.sidebar}>
      <div className="flex h-[72px] items-center gap-3 border-b border-[#e8ecf2] px-5">
        <div className="flex size-[34px] items-center justify-center rounded-lg bg-[#2563eb] text-white">
          <GraduationCap className="size-5" strokeWidth={2} aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-4 text-[#111827]">
            College ERP Platform
          </p>
          <p className="truncate text-[11px] text-[#64748b]">Super Admin Console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Platform">
        {superAdminNavigation.map((group) => (
          <div key={group.label} className="mb-2">
            <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#8a94a3]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex h-[34px] items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
                        active
                          ? "bg-[#eff6ff] text-[#1d4ed8]"
                          : "text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]",
                      )}
                    >
                      <Icon className="size-[18px] shrink-0" strokeWidth={2} aria-hidden />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex h-[45px] items-center gap-2.5 border-t border-[#e8ecf2] px-4 text-[12px] text-[#64748b]">
        <PanelLeftClose className="size-4 shrink-0" aria-hidden />
        <span className="flex-1">Collapse sidebar</span>
        <span className="text-[11px] text-[#94a3b8]">v1.0</span>
      </div>
    </aside>
  );
}