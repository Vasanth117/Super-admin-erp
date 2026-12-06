"use client";

import { CollegeCell } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { DashboardPanel } from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import type { DashboardAttentionRow } from "@/features/super-admin/types/platform-dashboard-page";

const ATTENTION_TONE: Record<string, "expiring" | "overdue" | "suspended" | "warning" | "muted"> =
  {
    expiring: "expiring",
    overdue: "overdue",
    suspended: "suspended",
    warning: "warning",
  };

function attentionPillTone(row: DashboardAttentionRow) {
  const key = row.status_tone ?? "warning";
  if (key === "expiring" || key === "overdue" || key === "suspended") {
    return key === "overdue" || key === "suspended" ? "overdue" : "expiring";
  }
  return ATTENTION_TONE[key] ?? "warning";
}

export function DashboardAttentionPanel({
  rows = [],
}: {
  rows?: DashboardAttentionRow[] | null;
}) {
  const items = rows ?? [];
  const count = items.length;

  return (
    <DashboardPanel
      title="Colleges requiring attention"
      badge={count > 0 ? `● ${count} open` : undefined}
    >
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">No colleges need attention.</p>
      ) : (
        <ul className="divide-y divide-[#f8fafc]">
          {items.map((row) => {
            const tenantKey = row.tenant_id ?? row.alert_id;
            const name = row.tenant_name ?? row.title;
            const tone = attentionPillTone(row);
            const pillTone =
              tone === "overdue" || tone === "suspended"
                ? "overdue"
                : tone === "expiring"
                  ? "expiring"
                  : "warning";
            return (
              <li key={row.alert_id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <CollegeCell
                    tenantId={tenantKey}
                    name={name}
                    subtitle={row.detail}
                    initials={row.avatar_initials || name.slice(0, 2).toUpperCase()}
                  />
                </div>
                <AttentionStatusPill label={row.status_label} tone={pillTone} />
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}

function AttentionStatusPill({
  label,
  tone,
}: {
  label: string;
  tone: "expiring" | "overdue" | "warning";
}) {
  const styles = {
    expiring: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
    overdue: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
    warning: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  }[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${styles.bg} ${styles.text}`}
    >
      <span className={`size-1.5 rounded-full ${styles.dot}`} aria-hidden />
      {label}
    </span>
  );
}