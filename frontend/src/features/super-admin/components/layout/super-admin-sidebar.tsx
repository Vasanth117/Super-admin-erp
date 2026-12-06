"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { BenchendLogo, BenchendMark } from "@/components/companyicon";
import { superAdminNavigation } from "@/features/super-admin/config/navigation";
import { SuperAdminSidebarFooter } from "@/features/super-admin/components/layout/super-admin-sidebar-footer";
import { useSuperAdminSidebar } from "@/features/super-admin/components/layout/super-admin-sidebar-context";
import { useSidebarNavScroll } from "@/features/super-admin/components/layout/use-sidebar-nav-scroll";
import {
  SA_SIDEBAR_WIDTH_COLLAPSED,
  SA_SIDEBAR_WIDTH_EXPANDED,
} from "@/features/super-admin/styles/tokens";
import { sidebarChrome } from "@/features/super-admin/styles/sidebar";
import { cn } from "@/lib/utils";

/** Scrollable nav without a visible scrollbar track (reference shell). */
const navScrollClassName = cn(
  "overflow-y-auto overscroll-contain scroll-smooth",
  "[scrollbar-width:none] [-ms-overflow-style:none]",
  "[&::-webkit-scrollbar]:hidden",
);

function ScrollForMoreHint({
  visible,
  onClick,
}: {
  visible: boolean;
  onClick: () => void;
}) {
  if (!visible) return null;
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center",
        "bg-gradient-to-t from-white via-white to-white/0 pb-2.5 pt-12",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#e8ecf2] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#64748b] shadow-[0_2px_8px_rgba(15,23,42,0.08)] transition-colors hover:bg-[#fafbfd]"
      >
        Scroll for more
        <ChevronDown className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}

export function SuperAdminSidebar() {
  const pathname = usePathname();
  const { collapsed, toggleCollapsed } = useSuperAdminSidebar();
  const navRef = useRef<HTMLElement>(null);
  const { showScrollHint, scrollDown } = useSidebarNavScroll(navRef, [
    collapsed,
    pathname,
  ]);

  const width = collapsed ? SA_SIDEBAR_WIDTH_COLLAPSED : SA_SIDEBAR_WIDTH_EXPANDED;

  return (
    <aside
      className="relative sticky top-0 z-20 flex h-screen shrink-0 flex-col border-r bg-white transition-[width] duration-200 ease-out"
      style={{ width, borderColor: sidebarChrome.border }}
    >
      <button
        type="button"
        onClick={toggleCollapsed}
        className={cn(
          "absolute right-0 top-[15px] z-30 flex size-[30px] translate-x-1/2 items-center justify-center",
          "rounded-[10px] border bg-white text-[#94a3b8] shadow-[0_2px_10px_rgba(15,23,42,0.1)]",
          "transition-colors hover:bg-[#fafbfd] hover:text-[#64748b]",
        )}
        style={{ borderColor: sidebarChrome.border }}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="size-3.5" strokeWidth={2.25} aria-hidden />
        ) : (
          <ChevronLeft className="size-3.5" strokeWidth={2.25} aria-hidden />
        )}
      </button>

      <div
        className={cn(
          "flex h-[60px] shrink-0 items-center border-b",
          collapsed ? "justify-center px-2" : "gap-2.5 px-4 pr-5",
        )}
        style={{ borderColor: sidebarChrome.border }}
      >
        {!collapsed ? (
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5">
            <BenchendMark width={30} height={30} title="" />
            <BenchendLogo width={100} height={23} title="" className="h-[23px] w-auto" />
          </Link>
        ) : (
          <Link href="/dashboard" className="flex items-center justify-center" title="benchend">
            <BenchendMark width={30} height={30} title="benchend" />
          </Link>
        )}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <nav
          ref={navRef}
          className={cn(
            navScrollClassName,
            "min-h-0 flex-1",
            collapsed ? "px-2 py-2" : "px-3 py-2",
            showScrollHint && !collapsed ? "pb-[3.25rem]" : "pb-2",
          )}
          aria-label="Platform"
        >
          {superAdminNavigation.map((group, groupIndex) => (
            <div key={group.label} className={cn(groupIndex > 0 && "mt-1")}>
              {!collapsed ? (
                <p
                  className="px-2.5 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.08em] first:pt-2"
                  style={{ color: sidebarChrome.groupLabel }}
                >
                  {group.label}
                </p>
              ) : (
                <div
                  className="my-2 border-t first:mt-0 first:border-0"
                  style={{ borderColor: "#f1f5f9" }}
                />
              )}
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
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "flex items-center rounded-lg text-[13px] font-medium leading-none transition-colors",
                          collapsed
                            ? "h-10 justify-center px-0"
                            : "h-[38px] gap-3 px-2.5",
                          active
                            ? "text-[#1b2430]"
                            : "hover:text-[#1b2430]",
                        )}
                        style={{
                          backgroundColor: active ? sidebarChrome.navActiveBg : undefined,
                          color: active ? sidebarChrome.navTextHover : sidebarChrome.navText,
                        }}
                      >
                        <Icon
                          className="size-[18px] shrink-0"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {!collapsed ? (
          <ScrollForMoreHint visible={showScrollHint} onClick={scrollDown} />
        ) : null}
      </div>

      <SuperAdminSidebarFooter collapsed={collapsed} />
    </aside>
  );
}