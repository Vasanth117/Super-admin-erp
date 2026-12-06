"use client";

import type { PlatformDashboardPage } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const STAGE_BADGES = [
  "bg-[#1d4ed8] text-white",
  "bg-[#2563eb] text-white",
  "bg-[#3b82f6] text-white",
  "bg-[#6366f1] text-white",
  "bg-[#818cf8] text-white",
  "bg-[#a5b4fc] text-[#1e3a8a]",
];

type DashboardOnboardingFunnelProps = {
  stages: PlatformDashboardPage["onboarding_funnel"];
  windowDays: number;
};

export function DashboardOnboardingFunnel({
  stages,
  windowDays,
}: DashboardOnboardingFunnelProps) {
  return (
    <div className={cn(saShell.card, "flex h-full flex-col")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">College onboarding funnel</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">Last {windowDays} days</p>
      </div>
      <ul className="flex flex-1 flex-col justify-center gap-0 px-5 py-4">
        {stages.map((stage, index) => {
          const badgeClass = STAGE_BADGES[Math.min(index, STAGE_BADGES.length - 1)];
          const isFirst = index === 0;
          return (
            <li
              key={stage.key}
              className="flex items-center justify-between gap-3 border-b border-[#f8fafc] py-3 last:border-0"
            >
              <span className="min-w-0 flex-1 text-sm text-[#334155]">{stage.label}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span
                  className={cn(
                    "min-w-[2.75rem] rounded-lg px-2.5 py-1 text-center text-sm font-semibold tabular-nums",
                    badgeClass,
                  )}
                >
                  {stage.count}
                </span>
                <span className="w-[4.5rem] text-right text-xs text-[#94a3b8]">
                  {isFirst
                    ? "100%"
                    : stage.conversion_pct != null
                      ? `${stage.conversion_pct}% conv.`
                      : "—"}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}