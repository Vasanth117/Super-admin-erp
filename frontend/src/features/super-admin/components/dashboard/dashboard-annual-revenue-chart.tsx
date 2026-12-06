"use client";

import type { AnnualRevenuePoint } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function formatAxisRupees(cents: number): string {
  const rupees = cents / 100;
  if (rupees >= 10_000_000) {
    const cr = rupees / 10_000_000;
    return `₹${cr % 1 === 0 ? cr : cr.toFixed(1)}Cr`;
  }
  if (rupees >= 100_000) {
    return `₹${Math.round(rupees / 100_000)}L`;
  }
  return `₹${Math.round(rupees).toLocaleString()}`;
}

function niceMax(cents: number): number {
  if (cents <= 0) return 2_500_000_000;
  const step = 625_000_000;
  return Math.ceil(cents / step) * step;
}

export function DashboardAnnualRevenueChart({
  series = [],
}: {
  series?: AnnualRevenuePoint[] | null;
}) {
  const points = series ?? [];
  const peak = Math.max(0, ...points.map((p) => p.recognised_cents));
  const maxCents = niceMax(peak);
  const w = 360;
  const h = 220;
  const padL = 42;
  const padR = 8;
  const padT = 12;
  const padB = 36;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const barSlot = chartW / Math.max(points.length, 1);
  const barW = Math.min(36, barSlot * 0.55);
  const baseY = padT + chartH;
  const yAt = (cents: number) => padT + chartH - (cents / maxCents) * chartH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxCents * t));

  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Annual revenue</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">Recognised revenue by financial year</p>
      </div>
      <div className="overflow-x-auto px-3 pb-4 pt-2">
        {points.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#64748b]">No recognised revenue yet.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-[240px] w-full min-w-[280px]" role="img">
            <title>Annual recognised revenue by financial year</title>
            {yTicks.map((tick) => {
              const y = yAt(tick);
              return (
                <g key={tick}>
                  <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                  <text
                    x={padL - 4}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-[#94a3b8] text-[8px]"
                  >
                    {formatAxisRupees(tick)}
                  </text>
                </g>
              );
            })}
            {points.map((point, index) => {
              const cx = padL + index * barSlot + barSlot / 2;
              const y = yAt(point.recognised_cents);
              const barH = Math.max(baseY - y, point.recognised_cents > 0 ? 2 : 0);
              return (
                <g key={point.fy_label}>
                  <rect
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={barH}
                    rx={4}
                    fill="#2563eb"
                  />
                  <text
                    x={cx}
                    y={h - 8}
                    textAnchor="middle"
                    className="fill-[#94a3b8] text-[9px]"
                  >
                    {point.fy_label}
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