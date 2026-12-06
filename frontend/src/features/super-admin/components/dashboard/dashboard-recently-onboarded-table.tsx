"use client";

import type { DashboardTenantRow } from "@/features/super-admin/types/platform-dashboard-page";
import {
  CollegeCell,
  DashboardDataTable,
  DotPill,
  formatDashboardDate,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";

export function DashboardRecentlyOnboardedTable({
  rows = [],
}: {
  rows?: DashboardTenantRow[] | null;
}) {
  const items = rows ?? [];

  return (
    <DashboardDataTable
      title="Recently onboarded colleges"
      actionHref="/tenants"
      actionLabel="View all"
      headers={["College", "Plan", "Go-live", "Status"]}
      empty="No colleges onboarded yet."
      isEmpty={items.length === 0}
    >
      {items.map((row) => (
        <tr key={row.tenant_id} className="border-b border-[#f8fafc] last:border-0">
          <td className="px-5 py-3 align-middle">
            <CollegeCell
              tenantId={row.tenant_id}
              name={row.name}
              subtitle={row.subtitle}
              initials={row.avatar_initials || row.code.slice(0, 2).toUpperCase()}
            />
          </td>
          <td className="px-5 py-3 align-middle">
            {row.plan_label ? (
              <DotPill
                label={row.plan_label}
                tone={row.plan_tone ?? "default"}
                variant="plan"
              />
            ) : (
              "—"
            )}
          </td>
          <td className="whitespace-nowrap px-5 py-3 align-middle text-[#334155]">
            {formatDashboardDate(row.occurred_at)}
          </td>
          <td className="px-5 py-3 align-middle">
            <DotPill
              label={row.status_label || row.status}
              tone={row.status_tone ?? "muted"}
            />
          </td>
        </tr>
      ))}
    </DashboardDataTable>
  );
}