"use client";

import type { MrrSeriesPoint } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

type DashboardMrrChartProps = {
  series: MrrSeriesPoint[];
  months: number;
  monthOptions: number[];
  onMonthsChange: (months: number) => void;
};

function formatAxisRupees(cents: number): string {
  const rupees = cents / 100;
  if (rupees >= 10_000_000) {
    const cr = rupees / 10_000_000;
    return `₹${cr % 1 === 0 ? cr : cr.toFixed(1)}Cr`;
  }
  if (rupees >= 100_000) {
    const lakhs = rupees / 100_000;
    return `₹${lakhs % 1 === 0 ? lakhs : lakhs.toFixed(1)}L`;
  }
  return `₹${Math.round(rupees).toLocaleString()}`;
}

function periodLabel(months: number): string {
  if (months === 12) return "Last 12 months";
  return `Last ${months} months`;
}

function niceAxisMaxCents(series: MrrSeriesPoint[]): number {
  const peak = Math.max(
    0,
    ...series.flatMap((p) => [p.new_business_cents, p.new_business_cents + p.expansion_cents]),
  );
  if (peak <= 0) return 200_000_000; // ₹2 Cr default scale
  const step = 5_000_000; // ₹50L
  return Math.ceil(peak / step) * step;
}

export function DashboardMrrChart({
  series,
  months,
  monthOptions,
  onMonthsChange,
}: DashboardMrrChartProps) {
  const maxCents = niceAxisMaxCents(series);
  const w = 560;
  const h = 240;
  const padL = 44;
  const padR = 12;
  const padT = 16;
  const padB = 32;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const groupW = chartW / Math.max(series.length, 1);
  const barW = Math.min(14, groupW * 0.28);
  const gap = 3;

  const yAt = (cents: number) => padT + chartH - (cents / maxCents) * chartH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxCents * t));

  const options = monthOptions.length ? monthOptions : [3, 6, 12];

  return (
    <div className={cn(saShell.card)}>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#f1f5f9] px-5 py-3.5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Monthly recurring revenue</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">MRR in ₹, new vs expansion</p>
        </div>
        <label className="relative">
          <span className="sr-only">MRR period</span>
          <select
            value={String(months)}
            onChange={(e) => onMonthsChange(Number(e.target.value))}
            className="h-8 appearance-none rounded-lg border border-[#e8ecf2] bg-white py-1 pl-3 pr-7 text-xs font-medium text-[#334155]"
          >
            {options.map((m) => (
              <option key={m} value={m}>
                {periodLabel(m)}
              </option>
            ))}
          </select>
          <span
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[#94a3b8]"
            aria-hidden
          >
            ▾
          </span>
        </label>
      </div>
      <div className="overflow-x-auto px-4 pb-4 pt-3">
        <div className="mb-2 flex gap-4 text-xs text-[#64748b]">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-[#2563eb]" />
            New business
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-[#7c3aed]" />
            Expansion
          </span>
        </div>
        {series.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748b]">No MRR data for this period.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-[260px] w-full min-w-[320px]" role="img">
            <title>Monthly recurring revenue</title>
            {yTicks.map((tick) => {
              const y = yAt(tick);
              return (
                <g key={tick}>
                  <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-[#94a3b8] text-[9px]"
                  >
                    {formatAxisRupees(tick)}
                  </text>
                </g>
              );
            })}
            {series.map((point, index) => {
              const groupX = padL + index * groupW + groupW / 2;
              const baseY = padT + chartH;
              const newY = yAt(point.new_business_cents);
              const newH = Math.max(baseY - newY, 0);
              const expY = yAt(point.expansion_cents);
              const expH = Math.max(baseY - expY, point.expansion_cents > 0 ? 2 : 0);
              return (
                <g key={`${point.period}-${index}`}>
                  <rect
                    x={groupX - barW - gap / 2}
                    y={newY}
                    width={barW}
                    height={newH}
                    rx={3}
                    fill="#2563eb"
                  />
                  <rect
                    x={groupX + gap / 2}
                    y={expY}
                    width={barW}
                    height={expH}
                    rx={3}
                    fill="#7c3aed"
                  />
                  <text
                    x={groupX}
                    y={h - 10}
                    textAnchor="middle"
                    className="fill-[#94a3b8] text-[10px]"
                  >
                    {point.period}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}