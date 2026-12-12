import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Gray pill beside page title (Onboarding / Helpdesk style). */
export function PageHeaderStatusPill({
  children,
  dotClassName = "bg-[#a855f7]",
}: {
  children: ReactNode;
  dotClassName?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
      <span className={cn("size-1.5 shrink-0 rounded-full", dotClassName)} aria-hidden />
      {children}
    </span>
  );
}

/**
 * Standard Super Admin page title block.
 * `onboarding` matches Onboarding / Helpdesk Figma (26px bold title + slate status pill).
 */
export function PlatformPageHeader({
  title,
  subtitle,
  badge,
  actions,
  variant = "default",
}: {
  title: string;
  subtitle?: string | null;
  badge?: ReactNode;
  actions?: ReactNode;
  variant?: "default" | "onboarding";
}) {
  const isOnboarding = variant === "onboarding";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        isOnboarding ? "lg:flex-row lg:items-start lg:justify-between" : "sm:flex-row sm:items-start sm:justify-between",
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1
            className={cn(
              "text-[#0f172a]",
              isOnboarding
                ? "text-xl font-bold tracking-[-0.02em] sm:text-2xl lg:text-[26px]"
                : "text-[28px] font-semibold leading-9 tracking-tight",
            )}
          >
            {title}
          </h1>
          {badge}
        </div>
        {subtitle ? (
          <p
            className={cn(
              "text-sm text-[#64748b]",
              isOnboarding ? "mt-1 max-w-2xl" : "mt-1.5 max-w-[706px] leading-5",
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}