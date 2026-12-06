"use client";

import { cn } from "@/lib/utils";

export function StorageUsageBar({
  percent,
  tone = "normal",
}: {
  percent: number | null | undefined;
  tone?: "normal" | "warning";
}) {
  if (percent == null) {
    return <span className="text-sm text-[#94a3b8]">—</span>;
  }
  const clamped = Math.max(0, Math.min(100, percent));
  const fill =
    tone === "warning" ? "bg-[#f59e0b]" : "bg-[#2563eb]";

  return (
    <div className="flex min-w-[120px] items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
        <div className={cn("h-full rounded-full", fill)} style={{ width: `${clamped}%` }} />
      </div>
      <span className="w-9 shrink-0 text-right text-xs tabular-nums text-[#64748b]">
        {clamped}%
      </span>
    </div>
  );
}