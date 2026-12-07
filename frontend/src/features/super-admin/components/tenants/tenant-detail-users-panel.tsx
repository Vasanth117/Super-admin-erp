"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { fetchTenantUsersSummary } from "@/features/super-admin/api/tenant-users-page";
import { TenantUsersListDialog } from "@/features/super-admin/components/tenants/tenant-users-list-dialog";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantUsersGroupRow } from "@/features/super-admin/types/tenant-users-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GROUP_ICON_KEYS = new Set(["students", "faculty", "employees", "staff", "admins", "parents", "all"]);

export function TenantDetailUsersPanel({ tenantId }: { tenantId: string }) {
  const searchParams = useSearchParams();
  const [dialogGroup, setDialogGroup] = useState<TenantUsersGroupRow | null>(null);

  const { data: summary, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantUsersPage(tenantId, { summary_only: "1" }),
    queryFn: () => fetchTenantUsersSummary(tenantId),
  });

  const groups = (summary?.groups ?? []).filter((g) => g.key !== "all");
  const allGroup = summary?.groups.find((g) => g.key === "all");

  useEffect(() => {
    const groupKey = searchParams.get("group");
    if (!groupKey || !summary?.groups?.length) return;
    const match = summary.groups.find((g) => g.key === groupKey || g.segment === groupKey);
    if (match) setDialogGroup(match);
  }, [searchParams, summary?.groups]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={cn(saShell.card, "px-4 py-3")}>
          <p className="text-[11px] font-medium text-[#94a3b8]">Total accounts</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums text-[#0f172a]">
            {isLoading ? "…" : (summary?.total_users.toLocaleString() ?? "—")}
          </p>
        </div>
        <div className={cn(saShell.card, "px-4 py-3")}>
          <p className="text-[11px] font-medium text-[#94a3b8]">Active logins</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums text-[#0f172a]">
            {isLoading ? "…" : (summary?.active_users.toLocaleString() ?? "—")}
          </p>
        </div>
        <div className={cn(saShell.card, "flex items-center justify-between px-4 py-3")}>
          <div>
            <p className="text-[11px] font-medium text-[#94a3b8]">Browse</p>
            <p className="mt-0.5 text-sm font-medium text-[#334155]">Open a group to see names</p>
          </div>
          {allGroup && allGroup.count > 0 ? (
            <Button
              type="button"
              variant="outline"
              className="h-9 shrink-0 text-xs"
              onClick={() => setDialogGroup(allGroup)}
            >
              All accounts
            </Button>
          ) : null}
        </div>
      </div>

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">User groups</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            Counts for this college. Select a row to open the member list in a popup.
          </p>
        </div>

        {isError ? (
          <div className="px-5 py-10 text-center text-sm text-[#64748b]">
            Could not load user groups.
            {error instanceof Error ? <span className="mt-1 block text-xs">{error.message}</span> : null}
            <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
                <tr>
                  {["Group", "Members", "Details", ""].map((h) => (
                    <th key={h || "action"} className="px-5 py-2.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {isLoading
                  ? [1, 2, 3, 4].map((n) => (
                      <tr key={n}>
                        <td colSpan={4} className="px-5 py-4">
                          <Shimmer className="h-6 w-full" />
                        </td>
                      </tr>
                    ))
                  : groups.map((group) => (
                      <tr key={group.key} className="group hover:bg-[#f8fafc]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                              <Users className="size-4" aria-hidden />
                            </span>
                            <div>
                              <p className="font-semibold text-[#0f172a]">{group.label}</p>
                              {GROUP_ICON_KEYS.has(group.key) ? (
                                <p className="text-xs text-[#94a3b8] capitalize">{group.key}</p>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-lg font-bold tabular-nums text-[#0f172a]">
                          {group.display_count}
                        </td>
                        <td className="max-w-md px-5 py-4 text-[#64748b]">{group.description}</td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            className="h-9 gap-1 border-[#e2e8f0] text-xs font-medium"
                            disabled={group.count === 0}
                            onClick={() => setDialogGroup(group)}
                          >
                            View list
                            <ChevronRight className="size-3.5" aria-hidden />
                          </Button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TenantUsersListDialog
        open={dialogGroup !== null}
        tenantId={tenantId}
        group={dialogGroup}
        onClose={() => setDialogGroup(null)}
      />
    </div>
  );
}