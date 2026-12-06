"use client";

import type { DashboardRenewalRow } from "@/features/super-admin/types/platform-dashboard-page";
import {
  CollegeCell,
  DashboardDataTable,
  DotPill,
  formatDashboardDate,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";

export function DashboardUpcomingRenewalsTable({
  rows = [],
}: {
  rows?: DashboardRenewalRow[] | null;
}) {
  const items = rows ?? [];

  return (
    <DashboardDataTable
      title="Upcoming renewals"
      actionHref="/contracts"
      actionLabel="Renewal calendar"
      headers={["College", "Renews", "Value", "Status"]}
      empty="No renewals in the next 90 days."
      isEmpty={items.length === 0}
    >
      {items.map((row) => {
        const tenantKey = row.tenant_id ?? row.contract_id;
        const subtitle = row.tenant_code ?? undefined;
        return (
          <tr key={row.contract_id} className="border-b border-[#f8fafc] last:border-0">
            <td className="px-5 py-3 align-middle">
              <CollegeCell
                tenantId={tenantKey}
                name={row.tenant_name}
                subtitle={subtitle}
                initials={row.avatar_initials || (row.tenant_code?.slice(0, 2).toUpperCase() ?? "—")}
              />
            </td>
            <td className="whitespace-nowrap px-5 py-3 align-middle text-[#334155]">
              {formatDashboardDate(row.renews_at)}
            </td>
            <td className="whitespace-nowrap px-5 py-3 align-middle font-medium text-[#0f172a]">
              {row.value_display}
            </td>
            <td className="px-5 py-3 align-middle">
              <DotPill
                label={row.status_label || row.status}
                tone={row.status_tone ?? "due_soon"}
              />
            </td>
          </tr>
        );
      })}
    </DashboardDataTable>
  );
}