"use client";

import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Network } from "lucide-react";

import { DashboardPanel } from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import type { DashboardIncidentRow } from "@/features/super-admin/types/platform-dashboard-page";

const INCIDENT_ICONS: Record<NonNullable<DashboardIncidentRow["icon_key"]>, LucideIcon> = {
  alert: AlertTriangle,
  network: Network,
  check: CheckCircle2,
};

function incidentTitle(row: DashboardIncidentRow): string {
  const ref = row.reference ?? row.incident_id.slice(-4);
  const title = row.title.length > 28 ? `${row.title.slice(0, 25)}…` : row.title;
  return `${ref} · ${title}`;
}

function pillForRow(row: DashboardIncidentRow): { label: string; tone: string } {
  if (row.status_label && row.status_tone) {
    return { label: row.status_label, tone: row.status_tone };
  }
  return { label: row.status, tone: "muted" };
}

export function DashboardIncidentsPanel({ rows = [] }: { rows?: DashboardIncidentRow[] | null }) {
  const items = rows ?? [];

  return (
    <DashboardPanel
      title="Platform incidents"
      actionHref="/incidents"
      actionLabel="All incidents"
    >
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">No incidents.</p>
      ) : (
        <ul className="divide-y divide-[#f8fafc]">
          {items.map((row) => {
            const iconKey = row.icon_key ?? "alert";
            const Icon = INCIDENT_ICONS[iconKey] ?? AlertTriangle;
            const pill = pillForRow(row);
            return (
              <li key={row.incident_id} className="flex items-center gap-3 px-5 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                  <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#0f172a]">{incidentTitle(row)}</p>
                  {row.meta_line ? (
                    <p className="mt-0.5 truncate text-xs text-[#94a3b8]">{row.meta_line}</p>
                  ) : null}
                </div>
                <DotPill label={pill.label} tone={pill.tone} />
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}