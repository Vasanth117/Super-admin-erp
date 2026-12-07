"use client";

import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import type { TenantUsersRow } from "@/features/super-admin/types/tenant-users-page";

function statusToneToPill(tone: string): "active" | "warning" | "muted" | "error" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  return "muted";
}

export function TenantUsersListTable({
  rows,
  isLoading,
  dimmed,
}: {
  rows: TenantUsersRow[];
  isLoading?: boolean;
  dimmed?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
          <tr>
            {["Name", "ID", "Email", "Role", "Dept / programme", "Status", "Last login"].map((h) => (
              <th key={h} className="px-4 py-2.5 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={dimmed ? "divide-y divide-[#f1f5f9] opacity-70" : "divide-y divide-[#f1f5f9]"}>
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-4 py-8">
                <Shimmer className="h-8 w-full" />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-[#64748b]">
                No users in this group.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.user_id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[11px] font-semibold text-[#475569]"
                      aria-hidden
                    >
                      {row.avatar_initials}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-[#0f172a]">{row.full_name}</p>
                      <p className="text-xs text-[#94a3b8]">{row.group_label}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#64748b]">
                  {row.identifier_label}
                </td>
                <td className="max-w-[180px] truncate px-4 py-3 text-[#334155]">{row.email}</td>
                <td className="px-4 py-3 text-[#334155]">{row.role_label}</td>
                <td className="px-4 py-3 text-[#64748b]">{row.department_or_programme ?? "—"}</td>
                <td className="px-4 py-3">
                  <DotPill label={row.status_label} tone={statusToneToPill(row.status_tone)} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[#64748b]">{row.last_login_label}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}