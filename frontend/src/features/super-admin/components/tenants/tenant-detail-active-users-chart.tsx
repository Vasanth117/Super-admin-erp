"use client";

import {
  DEFAULT_TENANT_ACTIVE_USERS,
  type TenantDetailActiveUsers,
} from "@/features/super-admin/types/tenant-detail-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function TenantDetailActiveUsersChart({
  series,
}: {
  series?: TenantDetailActiveUsers | null;
}) {
  const safe = series ?? DEFAULT_TENANT_ACTIVE_USERS;
  const points = safe.points ?? [];
  const w = 640;
  const h = 220;
  const padL = 48;
  const padR = 16;
  const padT = 20;
  const padB = 36;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const maxY = Math.max(
    1,
    ...points.flatMap((p) => [p.students, p.staff]),
  );
  const yAt = (v: number) => padT + chartH - (v / maxY) * chartH;
  const xAt = (i: number) => padL + (i / Math.max(points.length - 1, 1)) * chartW;

  const linePath = (key: "students" | "staff") =>
    points.length === 0
      ? ""
      : points
          .map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i)} ${yAt(p[key])}`)
          .join(" ");

  const yTickFractions = [0, 0.25, 0.5, 0.75, 1] as const;

  return (
    <div className={cn(saShell.card, "overflow-hidden")}>
      <div className="border-b border-[#f1f5f9] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">{safe.title}</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">{safe.subtitle}</p>
        <div className="mt-3 flex gap-4 text-xs text-[#64748b]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#2563eb]" aria-hidden />
            {safe.students_label}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#a855f7]" aria-hidden />
            {safe.staff_label}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto px-2 pb-4 pt-2">
        {points.length === 0 ? (
          <p className="px-5 py-10 text-sm text-[#64748b]">No login activity in the last 30 days yet.</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="min-w-[520px] w-full" role="img" aria-label={safe.title}>
            {yTickFractions.map((fraction) => {
              const tick = Math.round(maxY * fraction);
              const y = yAt(tick);
              return (
                <g key={fraction}>
                  <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" strokeWidth={1} />
                  <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-[#94a3b8] text-[10px]">
                    {tick >= 1000 ? `${Math.round(tick / 1000)}k` : tick}
                  </text>
                </g>
              );
            })}
            <path d={linePath("staff")} fill="none" stroke="#a855f7" strokeWidth={2} strokeLinecap="round" />
            <path d={linePath("students")} fill="none" stroke="#2563eb" strokeWidth={2} strokeLinecap="round" />
            {points.map((p, i) => (
              <text
                key={`${i}-${p.date_label}`}
                x={xAt(i)}
                y={h - 8}
                textAnchor="middle"
                className="fill-[#94a3b8] text-[10px]"
              >
                {p.date_label}
              </text>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}