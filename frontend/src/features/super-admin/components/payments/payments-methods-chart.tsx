"use client";

import type { PaymentsMethodSegment } from "@/features/super-admin/types/payments-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const TONE_COLORS: Record<string, string> = {
  blue: "#2563eb",
  emerald: "#10b981",
  violet: "#8b5cf6",
  slate: "#94a3b8",
};

function donutStops(segments: PaymentsMethodSegment[]): string {
  let acc = 0;
  return segments
    .filter((s) => s.share_percent > 0)
    .map((seg, idx) => {
      const start = acc;
      acc += seg.share_percent;
      const color = TONE_COLORS[seg.tone] ?? TONE_COLORS.slate;
      return `${color} ${start}% ${acc}%`;
    })
    .join(", ");
}

export function PaymentsMethodsChart({
  totalPayments,
  segments,
}: {
  totalPayments: number;
  segments: PaymentsMethodSegment[];
}) {
  const stops = donutStops(segments);
  const hasData = segments.some((s) => s.count > 0);

  return (
    <section className={cn(saShell.card, "p-5")}>
      <h2 className="text-sm font-semibold text-[#0f172a]">Payment methods</h2>
      {!hasData ? (
        <p className="mt-16 text-center text-sm text-[#64748b]">Verified payments will appear here by method.</p>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div
            className="relative size-[140px] shrink-0 rounded-full"
            style={{ background: stops ? `conic-gradient(${stops})` : "#e2e8f0" }}
          >
            <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white px-2 text-center">
              <p className="text-lg font-bold leading-tight text-[#0f172a]">{totalPayments > 0 ? totalPayments : "—"}</p>
              <p className="text-[10px] text-[#64748b]">Payments</p>
            </div>
          </div>
          <ul className="min-w-0 flex-1 space-y-2.5 text-sm">
            {segments.map((seg, idx) => (
              <li key={seg.key} className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[#334155]">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: TONE_COLORS[seg.tone] ?? TONE_COLORS.slate }}
                    aria-hidden
                  />
                  {seg.label}
                </span>
                <span className="tabular-nums text-[#64748b]">
                  {seg.count}{" "}
                  <span className="text-[#94a3b8]">
                    ({seg.share_percent}
                    %)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}