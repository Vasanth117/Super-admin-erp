"use client";

import { DashboardPanel } from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import type { DashboardActivityRow } from "@/features/super-admin/types/platform-dashboard-page";
import { cn } from "@/lib/utils";

const TIMELINE_DOT: Record<NonNullable<DashboardActivityRow["tone"]>, string> = {
  blue: "border-[#2563eb] bg-white",
  orange: "border-[#ea580c] bg-white",
  red: "border-[#dc2626] bg-white",
  green: "border-[#16a34a] bg-white",
  muted: "border-[#94a3b8] bg-white",
};

export function DashboardAdminActivityPanel({
  rows = [],
}: {
  rows?: DashboardActivityRow[] | null;
}) {
  const items = rows ?? [];

  return (
    <DashboardPanel
      title="Recent Super Admin activity"
      actionHref="/audit"
      actionLabel="Audit logs"
    >
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">No activity logged.</p>
      ) : (
        <ul className="relative px-5 py-2">
          <span
            className="absolute bottom-4 left-[27px] top-4 w-px bg-[#e2e8f0]"
            aria-hidden
          />
          {items.map((row, index) => {
            const tone = row.tone ?? "blue";
            return (
              <li key={row.id} className={cn("relative flex gap-3 pb-4", index === items.length - 1 && "pb-1")}>
                <span
                  className={cn(
                    "relative z-[1] mt-1.5 size-2.5 shrink-0 rounded-full border-2",
                    TIMELINE_DOT[tone],
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#0f172a]">{row.headline}</p>
                  {row.detail ? (
                    <p className="mt-0.5 text-xs text-[#94a3b8]">{row.detail}</p>
                  ) : null}
                </div>
                <time className="shrink-0 text-xs text-[#94a3b8]">{row.time_label}</time>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}