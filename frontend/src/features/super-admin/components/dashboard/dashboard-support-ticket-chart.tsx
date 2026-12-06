"use client";

import type { SupportTicketTrendPoint } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const SEGMENTS = [
  { key: "critical" as const, color: "#ef4444", label: "Critical" },
  { key: "high" as const, color: "#f59e0b", label: "High" },
  { key: "medium" as const, color: "#2563eb", label: "Medium" },
  { key: "low" as const, color: "#94a3b8", label: "Low" },
];

function niceMax(total: number): number {
  if (total <= 0) return 200;
  const step = 50;
  return Math.max(200, Math.ceil(total / step) * step);
}

export function DashboardSupportTicketChart({
  series = [],
}: {
  series?: SupportTicketTrendPoint[] | null;
}) {
  const points = series ?? [];
  const peak = Math.max(
    0,
    ...points.map((p) => p.critical + p.high + p.medium + p.low),
  );
  const max = niceMax(peak);
  const w = 360;
  const h = 230;
  const padL = 32;
  const padR = 12;
  const padT = 16;
  const padB = 32;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const barSlot = chartW / Math.max(points.length, 1);
  const barW = Math.min(28, barSlot * 0.55);
  const baseY = padT + chartH;
  const yAt = (value: number) => padT + chartH - (value / max) * chartH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));

  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Support ticket trends</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">Tickets opened by priority</p>
      </div>
      <div className="overflow-x-auto px-3 pb-4 pt-3">
        <div className="mb-2 flex flex-wrap gap-3 text-xs text-[#64748b]">
          {SEGMENTS.map((seg) => (
            <span key={seg.key} className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[3px]"
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </span>
          ))}
        </div>
        {points.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748b]">No support tickets yet.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-[250px] w-full min-w-[280px]" role="img">
            <title>Support ticket trends by priority</title>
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
            {points.map((point, index) => {
              const cx = padL + index * barSlot + barSlot / 2;
              let stackTop = 0;
              return (
                <g key={point.period}>
                  {SEGMENTS.map((seg) => {
                    const value = point[seg.key];
                    const segBottom = stackTop + value;
                    const yTop = yAt(segBottom);
                    const yBottom = yAt(stackTop);
                    const height = Math.max(yBottom - yTop, value > 0 ? 1 : 0);
                    stackTop = segBottom;
                    return (
                      <rect
                        key={seg.key}
                        x={cx - barW / 2}
                        y={yTop}
                        width={barW}
                        height={height}
                        fill={seg.color}
                      />
                    );
                  })}
                  <text
                    x={cx}
                    y={baseY + 20}
                    textAnchor="middle"
                    className="fill-[#94a3b8] text-[9px]"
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