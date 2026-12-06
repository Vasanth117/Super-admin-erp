"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function DashboardPanel({
  title,
  badge,
  badgeTone = "muted",
  actionHref,
  actionLabel,
  children,
  className,
}: {
  title: string;
  badge?: string;
  badgeTone?: "muted" | "warning" | "danger";
  actionHref?: string;
  actionLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const badgeClass =
    badgeTone === "warning"
      ? "text-[#ea580c]"
      : badgeTone === "danger"
        ? "text-[#dc2626]"
        : "text-[#64748b]";

  return (
    <div className={cn(saShell.card, "flex h-full flex-col", className)}>
      <div className="flex flex-col gap-2 border-b border-[#f1f5f9] px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">{title}</h2>
          {badge ? (
            <span className={cn("text-xs font-medium", badgeClass)}>{badge}</span>
          ) : null}
        </div>
        {actionHref && actionLabel ? (
          <Link
            href={actionHref}
            className="shrink-0 text-xs font-medium text-[#2563eb] hover:underline"
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diffMs = Date.now() - then;
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} d ago`;
}