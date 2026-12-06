"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { kpiIconForKey } from "@/features/super-admin/components/dashboard/dashboard-kpi-icons";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export type PlatformKpiCardModel = {
  key: string;
  label: string;
  display_value: string;
  icon_key?: string;
  trend_label?: string | null;
  trend_direction?: "up" | "down" | "neutral" | null;
  trend_tone?: "positive" | "negative" | "muted" | null;
};

export function parseKpiTrendLabel(label: string): { primary: string; secondary: string | null } {
  const vsMatch = label.match(/^(.+?)\s+(vs\s+.+)$/i);
  if (vsMatch) {
    return { primary: vsMatch[1].trim(), secondary: vsMatch[2].trim() };
  }
  const thisMonth = label.match(/^([+-]?\d+)\s+(this month)$/i);
  if (thisMonth) {
    return { primary: thisMonth[1], secondary: thisMonth[2] };
  }
  const pctMatch = label.match(/^([+-]?\d+(?:\.\d+)?%)\s+(.+)$/);
  if (pctMatch) {
    return { primary: pctMatch[1], secondary: pctMatch[2] };
  }
  const intMatch = label.match(/^([+-]?\d+)\s+(.+)$/);
  if (intMatch) {
    return { primary: intMatch[1], secondary: intMatch[2] };
  }
  return { primary: label, secondary: null };
}

function showKpiTrend(kpi: PlatformKpiCardModel): boolean {
  if (!kpi.trend_label?.trim()) return false;
  if (kpi.trend_direction === "neutral" && kpi.trend_tone === "muted") {
    const parts = parseKpiTrendLabel(kpi.trend_label);
    if (parts.primary === "0") return false;
  }
  return true;
}

export function PlatformKpiCard({ kpi }: { kpi: PlatformKpiCardModel }) {
  const trend = kpi.trend_direction;
  const tone = kpi.trend_tone ?? (trend === "down" ? "negative" : "positive");
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const Icon = kpiIconForKey(kpi.icon_key ?? kpi.key);
  const trendParts = kpi.trend_label ? parseKpiTrendLabel(kpi.trend_label) : null;
  const showTrend = showKpiTrend(kpi) && trendParts;

  const pillClass =
    tone === "negative"
      ? "bg-[#fef2f2] text-[#dc2626]"
      : tone === "muted"
        ? "bg-[#f1f5f9] text-[#64748b]"
        : "bg-[#ecfdf5] text-[#16a34a]";

  return (
    <div
      className={cn(
        saShell.card,
        "flex min-h-[128px] flex-col justify-between p-4 ring-1 ring-[#e8ecf2]/80 ring-inset",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-medium leading-snug text-[#64748b]">{kpi.label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
          <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </span>
      </div>
      <div>
        <p className="text-[22px] font-bold tracking-tight text-[#0f172a] tabular-nums">
          {kpi.display_value}
        </p>
        {showTrend ? (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
                pillClass,
              )}
            >
              {trend && trend !== "neutral" ? <TrendIcon className="size-3" aria-hidden /> : null}
              {trendParts.primary}
            </span>
            {trendParts.secondary ? (
              <span className="font-medium text-[#94a3b8]">{trendParts.secondary}</span>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}