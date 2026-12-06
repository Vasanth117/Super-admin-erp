"use client";

import type { CSSProperties, ReactNode } from "react";

import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

type ShimmerProps = {
  className?: string;
  variant?: "default" | "muted" | "chart";
  delayMs?: number;
};

export function Shimmer({
  className,
  variant = "default",
  delayMs = 0,
}: ShimmerProps) {
  const style =
    delayMs > 0
      ? ({ "--shimmer-delay": `${delayMs}ms` } as CSSProperties)
      : undefined;

  return (
    <div
      className={cn(
        "sa-shimmer-bone rounded-md",
        variant === "muted" && "sa-shimmer-muted",
        variant === "chart" && "sa-shimmer-chart",
        className,
      )}
      style={style}
      aria-hidden
    />
  );
}

export function SkeletonCard({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        saShell.card,
        "overflow-hidden ring-1 ring-[#e8ecf2]/80 ring-inset",
        className,
      )}
      aria-hidden
    >
      {children}
    </div>
  );
}

export function SkeletonChartCard({ tall = false }: { tall?: boolean }) {
  return (
    <SkeletonCard className="flex min-h-[300px] flex-col">
      <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
        <div className="space-y-2.5">
          <Shimmer className="h-4 w-[148px]" delayMs={40} />
          <Shimmer className="h-3 w-[96px]" variant="muted" delayMs={80} />
        </div>
        <Shimmer className="h-8 w-[88px] rounded-lg" delayMs={120} />
      </div>
      <div
        className={cn(
          "flex flex-1 flex-col px-5 pb-5 pt-4",
          tall ? "min-h-[240px]" : "min-h-[200px]",
        )}
      >
        <Shimmer
          variant="chart"
          className={cn("w-full flex-1 rounded-xl", tall ? "min-h-[196px]" : "min-h-[160px]")}
          delayMs={60}
        />
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Shimmer
              key={i}
              className="h-2 w-7 rounded-full"
              variant="muted"
              delayMs={100 + i * 40}
            />
          ))}
        </div>
      </div>
    </SkeletonCard>
  );
}

export function SkeletonListPanel({ rows = 5 }: { rows?: number }) {
  return (
    <SkeletonCard className="min-h-[280px]">
      <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
        <Shimmer className="h-4 w-[152px]" delayMs={30} />
        <Shimmer className="h-3 w-14" variant="muted" delayMs={70} />
      </div>
      <div className="px-5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 border-b border-[#f8fafc] py-3.5 last:border-0"
          >
            <Shimmer
              className="size-8 shrink-0 rounded-lg"
              delayMs={50 + i * 55}
            />
            <div className="min-w-0 flex-1 space-y-2">
              <Shimmer
                className="h-3.5 max-w-[220px] w-[78%]"
                delayMs={80 + i * 55}
              />
              <Shimmer
                className="h-3 max-w-[160px] w-[52%]"
                variant="muted"
                delayMs={110 + i * 55}
              />
            </div>
            <Shimmer
              className="hidden h-6 w-[68px] shrink-0 rounded-full sm:block"
              delayMs={140 + i * 55}
            />
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}

export function SkeletonTableCard({ rows = 5 }: { rows?: number }) {
  return (
    <SkeletonCard>
      <div className="border-b border-[#f1f5f9] px-5 py-4">
        <Shimmer className="h-4 w-[168px]" delayMs={20} />
      </div>
      <div className="px-5 py-1">
        <div className="mb-2 hidden gap-4 border-b border-[#f8fafc] py-3 sm:grid sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Shimmer key={i} className="h-3 w-16" variant="muted" delayMs={40 + i * 30} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 border-b border-[#f8fafc] py-3.5 last:border-0"
          >
            <Shimmer className="size-8 shrink-0 rounded-full" delayMs={60 + i * 50} />
            <div className="grid flex-1 gap-2 sm:grid-cols-4">
              <Shimmer className="h-3.5 max-w-[140px] w-full" delayMs={90 + i * 50} />
              <Shimmer
                className="hidden h-3 max-w-[100px] w-full sm:block"
                variant="muted"
                delayMs={120 + i * 50}
              />
              <Shimmer
                className="hidden h-3 max-w-[80px] w-full sm:block"
                variant="muted"
                delayMs={150 + i * 50}
              />
              <Shimmer
                className="hidden h-6 w-16 rounded-full sm:ml-auto sm:block"
                delayMs={180 + i * 50}
              />
            </div>
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}

export function SkeletonKpiCard({ index = 0 }: { index?: number }) {
  const base = index * 90;

  return (
    <div
      className={cn(
        saShell.card,
        "flex min-h-[128px] flex-col justify-between p-4 ring-1 ring-[#e8ecf2]/80 ring-inset",
      )}
      aria-hidden
    >
      <div className="flex items-start justify-between gap-2">
        <Shimmer className="h-3 w-[88px]" delayMs={base} />
        <Shimmer className="size-8 shrink-0 rounded-lg" delayMs={base + 40} />
      </div>
      <div className="space-y-2.5">
        <Shimmer className="h-7 w-[72px]" delayMs={base + 80} />
        <div className="flex items-center gap-2">
          <Shimmer className="h-5 w-[52px] rounded-full" variant="muted" delayMs={base + 120} />
          <Shimmer className="h-3 w-[76px]" variant="muted" delayMs={base + 160} />
        </div>
      </div>
    </div>
  );
}