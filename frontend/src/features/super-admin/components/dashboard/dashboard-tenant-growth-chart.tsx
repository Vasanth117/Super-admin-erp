"use client";

import type { PlatformDashboardPage } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

type TenantGrowthChartProps = {
  series: PlatformDashboardPage["tenant_growth_series"];
  year: number;
  yearOptions: number[];
  onYearChange: (year: number) => void;
};

function niceAxisMax(value: number): number {
  if (value <= 0) return 200;
  const step = 50;
  const rounded = Math.ceil(value / step) * step;
  return Math.max(step * 4, rounded);
}

function TenantGrowthChartCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn(saShell.card, className)}>{children}</div>;
}

export function DashboardTenantGrowthChart({
  series,
  year,
  yearOptions,
  onYearChange,
}: TenantGrowthChartProps) {
  const max = niceAxisMax(
    Math.max(0, ...series.flatMap((p) => [p.total_cumulative, p.active_cumulative])),
  );
  const w = 560;
  const h = 220;
  const padL = 36;
  const padR = 16;
  const padT = 20;
  const padB = 28;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const xAt = (index: number) =>
    padL + (index / Math.max(series.length - 1, 1)) * chartW;
  const yAt = (value: number) => padT + chartH - (value / max) * chartH;

  const linePoints = (key: "total_cumulative" | "active_cumulative") =>
    series
      .map((point, index) => `${xAt(index)},${yAt(point[key])}`)
      .join(" ");

  const areaPath =
    series.length > 0
      ? (() => {
          const baseY = padT + chartH;
          const first = `L ${xAt(0)} ${yAt(series[0].total_cumulative)}`;
          const rest = series
            .slice(1)
            .map((point, index) => `L ${xAt(index + 1)} ${yAt(point.total_cumulative)}`)
            .join(" ");
          return `M ${xAt(0)} ${baseY} ${first} ${rest} L ${xAt(series.length - 1)} ${baseY} Z`;
        })()
      : "";

  const yTicks = [0, max * 0.25, max * 0.5, max * 0.75, max].map((v) => Math.round(v));

  const years = yearOptions.length ? yearOptions : [year];

  return (
    <TenantGrowthChartCard>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#f1f5f9] px-5 py-3.5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Tenant growth over time</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">Total vs active tenants</p>
        </div>
        <label className="relative">
          <span className="sr-only">Chart year</span>
          <select
            value={String(year)}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="h-8 appearance-none rounded-lg border border-[#e8ecf2] bg-white py-1 pl-3 pr-7 text-xs font-medium text-[#334155]"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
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
            <span className="size-2 rounded-full bg-[#2563eb]" />
            Total tenants
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#16a34a]" />
            Active tenants
          </span>
        </div>
        {series.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748b]">No growth data for this year.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="h-[240px] w-full min-w-[320px]" role="img">
            <title>Tenant growth for {year}</title>
            {yTicks.map((tick) => {
              const y = yAt(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={w - padR}
                    y1={y}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-[#94a3b8] text-[9px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            {areaPath ? (
              <path d={areaPath} fill="url(#growthFill)" opacity={0.35} />
            ) : null}
            <defs>
              <linearGradient id="growthFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              points={linePoints("total_cumulative")}
            />
            <polyline
              fill="none"
              stroke="#16a34a"
              strokeWidth="2"
              points={linePoints("active_cumulative")}
            />
            {series.map((point, index) => (
              <g key={`${point.period}-${index}`}>
                <circle
                  cx={xAt(index)}
                  cy={yAt(point.total_cumulative)}
                  r={3.5}
                  fill="#fff"
                  stroke="#2563eb"
                  strokeWidth="2"
                />
                <circle
                  cx={xAt(index)}
                  cy={yAt(point.active_cumulative)}
                  r={3.5}
                  fill="#fff"
                  stroke="#16a34a"
                  strokeWidth="2"
                />
                <text
                  x={xAt(index)}
                  y={h - 8}
                  textAnchor="middle"
                  className="fill-[#94a3b8] text-[10px]"
                >
                  {point.period}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </TenantGrowthChartCard>
  );
}