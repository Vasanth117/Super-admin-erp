"use client";

import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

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
import { useIsMobileNav } from "@/features/super-admin/hooks/use-media-query";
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
  const { collapsed, toggleCollapsed, mobileNavOpen, closeMobileNav } =
    useSuperAdminSidebar();
  const isMobileNav = useIsMobileNav();
  const navRef = useRef<HTMLElement>(null);
  const showCollapsedChrome = collapsed && !isMobileNav;
  const { showScrollHint, scrollDown } = useSidebarNavScroll(navRef, [
    showCollapsedChrome,
    pathname,
    isMobileNav,
  ]);

  useEffect(() => {
    if (isMobileNav) {
      closeMobileNav();
    }
  }, [pathname, isMobileNav, closeMobileNav]);

  const width = showCollapsedChrome
    ? SA_SIDEBAR_WIDTH_COLLAPSED
    : SA_SIDEBAR_WIDTH_EXPANDED;

  return (
    <aside
      className={cn(
        "flex h-screen shrink-0 flex-col border-r bg-white transition-[transform,width] duration-200 ease-out",
        "fixed inset-y-0 left-0 z-50 lg:sticky lg:top-0 lg:z-20 lg:translate-x-0",
        mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}
      style={{
        width: isMobileNav ? SA_SIDEBAR_WIDTH_EXPANDED : width,
        borderColor: sidebarChrome.border,
      }}
      aria-hidden={isMobileNav && !mobileNavOpen ? true : undefined}
    >
      <button
        type="button"
        onClick={toggleCollapsed}
        className={cn(
          "absolute right-0 top-[15px] z-30 hidden size-[30px] translate-x-1/2 items-center justify-center lg:flex",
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
          showCollapsedChrome ? "justify-center px-2" : "gap-2.5 px-4 pr-12 lg:pr-5",
        )}
        style={{ borderColor: sidebarChrome.border }}
      >
        {!showCollapsedChrome ? (
          <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-2.5">
            <BenchendMark width={30} height={30} title="" />
            <BenchendLogo width={100} height={23} title="" className="h-[23px] w-auto" />
          </Link>
        ) : (
          <Link href="/dashboard" className="flex items-center justify-center" title="benchend">
            <BenchendMark width={30} height={30} title="benchend" />
          </Link>
        )}
        {isMobileNav ? (
          <button
            type="button"
            onClick={closeMobileNav}
            className="ml-auto flex size-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="size-5" strokeWidth={1.75} />
          </button>
        ) : null}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <nav
          ref={navRef}
          className={cn(
            navScrollClassName,
            "min-h-0 flex-1",
            showCollapsedChrome ? "px-2 py-2" : "px-3 py-2",
            showScrollHint && !showCollapsedChrome ? "pb-[3.25rem]" : "pb-2",
          )}
          aria-label="Platform"
        >
          {superAdminNavigation.map((group, groupIndex) => (
            <div key={group.label} className={cn(groupIndex > 0 && "mt-1")}>
              {!showCollapsedChrome ? (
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
                        title={showCollapsedChrome ? item.label : undefined}
                        className={cn(
                          "flex items-center rounded-lg text-[13px] font-medium leading-none transition-colors",
                          showCollapsedChrome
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
                        {!showCollapsedChrome ? (
                          <span className="truncate">{item.label}</span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {!showCollapsedChrome ? (
          <ScrollForMoreHint visible={showScrollHint} onClick={scrollDown} />
        ) : null}
      </div>

      <SuperAdminSidebarFooter collapsed={showCollapsedChrome} />
    </aside>
  );
}