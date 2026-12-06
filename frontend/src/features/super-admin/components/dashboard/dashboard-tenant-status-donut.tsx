"use client";

import type { TenantStatusSlice } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  active: "#22c55e",
  trial: "#f59e0b",
  suspended: "#ef4444",
  pending: "#38bdf8",
  archived: "#94a3b8",
};

export function DashboardTenantStatusDonut({
  slices = [],
  total = 0,
}: {
  slices?: TenantStatusSlice[] | null;
  total?: number;
}) {
  const items = slices ?? [];
  let acc = 0;
  const stops = items.map((slice) => {
    const pct = total > 0 ? (slice.count / total) * 100 : 0;
    const start = acc;
    acc += pct;
    const color = STATUS_COLORS[slice.color_key] ?? "#cbd5e1";
    return `${color} ${start}% ${acc}%`;
  });

  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Tenant status distribution</h2>
      </div>
      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row sm:items-center">
        <div
          className="relative size-[140px] shrink-0 rounded-full"
          style={{
            background: items.length > 0 ? `conic-gradient(${stops.join(", ")})` : "#e2e8f0",
          }}
        >
          <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-white text-center">
            <p className="text-xl font-bold text-[#0f172a]">{total}</p>
            <p className="text-[10px] text-[#64748b]">Tenants</p>
          </div>
        </div>
        <ul className="min-w-0 flex-1 space-y-2.5">
          {items.length === 0 ? (
            <li className="text-sm text-[#64748b]">No tenants registered yet.</li>
          ) : (
            items.map((slice) => {
              const color = STATUS_COLORS[slice.color_key] ?? "#cbd5e1";
              const pct =
                total > 0 ? Math.round((slice.count / total) * 100) : slice.share_pct;
              return (
                <li
                  key={slice.key}
                  className="flex items-center justify-between gap-2 text-sm text-[#475569]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span>{slice.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-[#64748b]">
                    {slice.count} • {pct}%
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}