"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { fetchTenantAuditPage } from "@/features/super-admin/api/tenant-audit-page";
import { TenantAuditDetailDialog } from "@/features/super-admin/components/tenants/tenant-audit-detail-dialog";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantAuditLogRow, TenantAuditQueryRow } from "@/features/super-admin/types/tenant-audit-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function toneToPill(tone: string): "active" | "warning" | "muted" | "error" | "paid" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  if (tone === "blue") return "muted";
  return "muted";
}

type DialogTarget =
  | { kind: "query"; row: TenantAuditQueryRow }
  | { kind: "log"; row: TenantAuditLogRow }
  | null;

function QueryTable({
  title,
  subtitle,
  rows,
  onRowClick,
}: {
  title: string;
  subtitle: string;
  rows: TenantAuditQueryRow[];
  onRowClick: (row: TenantAuditQueryRow) => void;
}) {
  return (
    <div className={cn(saShell.card, "overflow-hidden")}>
      <div className="border-b border-[#f1f5f9] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">{title}</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
            <tr>
              {["Ticket", "Subject", "From", "Module", "Priority", "Status", "Updated"].map((h) => (
                <th key={h} className="px-5 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-[#64748b]">
                  No queries in this category.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={`${row.source}:${row.query_id}`}
                  className="cursor-pointer hover:bg-[#f8fafc]"
                  onClick={() => onRowClick(row)}
                >
                  <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-[#64748b]">{row.ticket_number}</td>
                  <td className="px-5 py-3 font-medium text-[#0f172a]">{row.title}</td>
                  <td className="px-5 py-3 text-[#334155]">{row.requester_name}</td>
                  <td className="px-5 py-3 text-[#64748b]">{row.module_key ?? row.category ?? "—"}</td>
                  <td className="px-5 py-3 text-[#64748b]">{row.priority_label}</td>
                  <td className="px-5 py-3">
                    <DotPill label={row.status_label} tone={toneToPill(row.status_tone)} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.updated_at_display}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TenantDetailAuditPanel({ tenantId }: { tenantId: string }) {
  const [dialogTarget, setDialogTarget] = useState<DialogTarget>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantAuditPage(tenantId),
    queryFn: () => fetchTenantAuditPage(tenantId),
  });

  if (isError) {
    return (
      <div className={cn(saShell.card, "px-6 py-10 text-center text-sm text-[#64748b]")}>
        Could not load audit data.
        <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {isLoading && !data
          ? [1, 2, 3, 4, 5].map((n) => (
              <div key={n} className={cn(saShell.card, "px-4 py-3")}>
                <Shimmer className="h-3 w-20" variant="muted" />
                <Shimmer className="mt-2 h-6 w-10" />
              </div>
            ))
          : data?.summary.map((m) => (
              <div key={m.key} className={cn(saShell.card, "px-4 py-3")}>
                <p className="text-[11px] font-medium text-[#94a3b8]">{m.label}</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0f172a]">{m.display_value}</p>
              </div>
            ))}
      </div>

      <QueryTable
        title="College queries (helpdesk)"
        subtitle="Requests raised inside the college to admins — library, finance, hostel, exams, IT, etc."
        rows={data?.college_queries ?? []}
        onRowClick={(row) => setDialogTarget({ kind: "query", row })}
      />

      {(data?.platform_queries.length ?? 0) > 0 ? (
        <QueryTable
          title="Platform support tickets"
          subtitle="Queries escalated to the SaaS platform team"
          rows={data?.platform_queries ?? []}
          onRowClick={(row) => setDialogTarget({ kind: "query", row })}
        />
      ) : null}

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Change & action audit log</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Who changed what, when, and outcome — click a row for full metadata.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              <tr>
                {["When", "Actor", "Action", "Details", "Resource", "Outcome", "IP"].map((h) => (
                  <th key={h} className="px-5 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-6">
                    <Shimmer className="h-6 w-full" />
                  </td>
                </tr>
              ) : (data?.audit_log ?? []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#64748b]">
                    No audit entries yet.
                  </td>
                </tr>
              ) : (
                data?.audit_log.map((row) => (
                  <tr
                    key={row.entry_id}
                    className="cursor-pointer hover:bg-[#f8fafc]"
                    onClick={() => setDialogTarget({ kind: "log", row })}
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.timestamp_display}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#0f172a]">{row.actor_name}</p>
                      {row.actor_role ? <p className="text-xs text-[#94a3b8]">{row.actor_role}</p> : null}
                    </td>
                    <td className="px-5 py-3">
                      <DotPill label={row.action_label} tone={toneToPill(row.action_tone)} />
                    </td>
                    <td className="max-w-[240px] truncate px-5 py-3 text-[#334155]" title={row.change_summary}>
                      {row.change_summary}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#64748b]">{row.resource_type}</td>
                    <td className="px-5 py-3 text-[#334155]">{row.outcome}</td>
                    <td className="px-5 py-3 font-mono text-xs text-[#64748b]">{row.ip_address ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TenantAuditDetailDialog
        open={dialogTarget !== null}
        tenantId={tenantId}
        target={dialogTarget}
        onClose={() => setDialogTarget(null)}
      />
    </div>
  );
}