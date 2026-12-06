"use client";

import type { LucideIcon } from "lucide-react";
import { Calendar, Megaphone, Plus, Sparkles } from "lucide-react";
import Link from "next/link";

import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { DashboardAnnouncementRow } from "@/features/super-admin/types/platform-dashboard-page";
import { cn } from "@/lib/utils";

const ANNOUNCEMENT_ICONS: Record<
  NonNullable<DashboardAnnouncementRow["icon_key"]>,
  LucideIcon
> = {
  calendar: Calendar,
  sparkles: Sparkles,
  megaphone: Megaphone,
};

function iconForRow(row: DashboardAnnouncementRow): LucideIcon {
  const key = row.icon_key ?? "megaphone";
  return ANNOUNCEMENT_ICONS[key] ?? Megaphone;
}

export function DashboardAnnouncementsPanel({
  rows = [],
}: {
  rows?: DashboardAnnouncementRow[] | null;
}) {
  const items = rows ?? [];

  return (
    <div className={cn(saShell.card, "overflow-hidden")}>
      <div className="flex flex-col gap-3 border-b border-[#f1f5f9] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Platform announcements</h2>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/notifications"
            className="text-xs font-medium text-[#2563eb] hover:underline"
          >
            View all
          </Link>
          <Link
            href="/notifications?create=1"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-medium text-[#0f172a] shadow-sm hover:bg-[#f8fafc]"
          >
            <Plus className="size-3.5" strokeWidth={2} aria-hidden />
            New announcement
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">
          No announcements yet. Create one to broadcast maintenance, features, or reminders.
        </p>
      ) : (
        <div className="grid gap-3 p-5 sm:grid-cols-2">
            {items.map((row) => {
              const Icon = iconForRow(row);
              const tone = row.status_tone ?? "muted";
              const statusLabel = row.status_label ?? row.status;
              return (
                <article
                  key={row.id}
                  className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#0f172a]">{row.title}</p>
                    <p className="mt-0.5 truncate text-xs text-[#94a3b8]">{row.subtitle}</p>
                  </div>
                  <DotPill label={statusLabel} tone={tone} />
                </article>
              );
            })}
        </div>
      )}
    </div>
  );
}