"use client";

import type { PaymentsCollectionsPoint } from "@/features/super-admin/types/payments-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function formatAxis(cents: number): string {
  const r = cents / 100;
  if (r >= 10_000_000) return `₹${(r / 10_000_000).toFixed(1)}Cr`;
  if (r >= 100_000) return `₹${(r / 100_000).toFixed(0)}L`;
  return `₹${Math.round(r).toLocaleString()}`;
}

export function PaymentsCollectionsChart({ points }: { points: PaymentsCollectionsPoint[] }) {
  const maxCents = Math.max(
    1,
    ...points.flatMap((p) => [p.billed_cents, p.collected_cents]),
  );
  const w = 520;
  const h = 220;
  const padL = 48;
  const padR = 16;
  const padT = 12;
  const padB = 28;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const step = chartW / Math.max(points.length - 1, 1);

  const yAt = (cents: number) => padT + chartH - (cents / maxCents) * chartH;

  const collectedPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${padL + i * step} ${yAt(p.collected_cents)}`)
    .join(" ");
  const billedPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${padL + i * step} ${yAt(p.billed_cents)}`)
    .join(" ");
  const areaPath = `${collectedPath} L ${padL + (points.length - 1) * step} ${padT + chartH} L ${padL} ${padT + chartH} Z`;

  return (
    <section className={cn(saShell.card, "p-5")}>
      <h2 className="text-sm font-semibold text-[#0f172a]">Collections</h2>
      <div className="mt-4 flex items-center gap-4 text-xs text-[#64748b]">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#16a34a]" />
          Collected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full border-2 border-[#2563eb] bg-white" />
          Billed
        </span>
      </div>
      {points.every((p) => p.billed_cents === 0 && p.collected_cents === 0) ? (
        <p className="mt-16 text-center text-sm text-[#64748b]">No billing or collection data yet.</p>
      ) : (
        <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-auto w-full" role="img" aria-label="Collections chart">
          {[0, 0.5, 1].map((t) => {
            const y = padT + chartH * (1 - t);
            return (
              <g key={t}>
                <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#f1f5f9" />
                <text x={padL - 6} y={y + 4} textAnchor="end" className="fill-[#94a3b8] text-[10px]">
                  {formatAxis(maxCents * t)}
                </text>
              </g>
            );
          })}
          <path d={areaPath} fill="url(#collectionsFill)" opacity={0.35} />
          <defs>
            <linearGradient id="collectionsFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={collectedPath} fill="none" stroke="#16a34a" strokeWidth={2.5} />
          <path
            d={billedPath}
            fill="none"
            stroke="#2563eb"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          {points.map((p, i) => (
            <text
              key={p.month_key}
              x={padL + i * step}
              y={h - 6}
              textAnchor="middle"
              className="fill-[#64748b] text-[11px]"
            >
              {p.month_label}
            </text>
          ))}
        </svg>
      )}
    </section>
  );
}