"use client";

import type { RenewalTrendPoint } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function niceMax(value: number): number {
  if (value <= 0) return 50;
  const step = 12.5;
  return Math.max(50, Math.ceil(value / step) * step);
}

export function DashboardRenewalTrendsChart({
  series = [],
}: {
  series?: RenewalTrendPoint[] | null;
}) {
  const points = series ?? [];
  const peak = Math.max(0, ...points.flatMap((p) => [p.renewed, p.churned]));
  const max = niceMax(peak);
  const w = 360;
  const h = 220;
  const padL = 32;
  const padR = 12;
  const padT = 16;
  const padB = 32;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const baseY = padT + chartH;
  const xAt = (index: number) =>
    padL + (index / Math.max(points.length - 1, 1)) * chartW;
  const yAt = (value: number) => padT + chartH - (value / max) * chartH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));

  const line = (key: "renewed" | "churned") =>
    points.map((p, i) => `${xAt(i)},${yAt(p[key])}`).join(" ");

  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Subscription renewal trends</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">Renewed vs churned per quarter</p>
      </div>
      <div className="overflow-x-auto px-3 pb-4 pt-3">
        <div className="mb-2 flex gap-4 text-xs text-[#64748b]">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-[#22c55e]" />
            Renewed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-[#ef4444]" />
            Churned
          </span>
        </div>
        {points.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748b]">No renewal history yet.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-[240px] w-full min-w-[280px]" role="img">
            <title>Subscription renewal trends</title>
            {yTicks.map((tick) => {
              const y = yAt(tick);
              return (
                <g key={tick}>
                  <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                  <text
                    x={padL - 4}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-[#94a3b8] text-[9px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="#22c55e" strokeWidth="2" points={line("renewed")} />
            <polyline fill="none" stroke="#ef4444" strokeWidth="2" points={line("churned")} />
            {points.map((point, index) => (
              <g key={point.period}>
                <circle
                  cx={xAt(index)}
                  cy={yAt(point.renewed)}
                  r={3.5}
                  fill="#fff"
                  stroke="#22c55e"
                  strokeWidth="2"
                />
                <circle
                  cx={xAt(index)}
                  cy={yAt(point.churned)}
                  r={3.5}
                  fill="#fff"
                  stroke="#ef4444"
                  strokeWidth="2"
                />
                <text
                  x={xAt(index)}
                  y={baseY + 20}
                  textAnchor="middle"
                  className="fill-[#94a3b8] text-[9px]"
                >
                  {point.period}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}