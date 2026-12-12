"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Info } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  fetchPlatformRoleDetailPage,
  savePlatformRolePermissions,
} from "@/features/super-admin/api/platform-users-page";
import { CompactPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { platformRoleDetailKey } from "@/features/super-admin/query-keys";
import type { RolePermissionArea } from "@/features/super-admin/types/platform-users-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const ACTIONS = ["view", "create", "edit", "delete", "approve"] as const;

export function PlatformRolePermissionsScreen({ roleCode }: { roleCode: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: platformRoleDetailKey(roleCode),
    queryFn: () => fetchPlatformRoleDetailPage(roleCode),
  });

  const [draft, setDraft] = useState<RolePermissionArea[] | null>(null);
  const [feedback, setFeedback] = useState({ open: false, title: "", message: "", tone: "success" as const });

  const areas = useMemo(() => draft ?? data?.areas ?? [], [draft, data?.areas]);

  const saveMutation = useMutation({
    mutationFn: () => savePlatformRolePermissions(roleCode, areas),
    onSuccess: (result) => {
      setFeedback({ open: true, title: "Role saved", message: result.message, tone: "success" });
      setDraft(null);
      void queryClient.invalidateQueries({ queryKey: platformRoleDetailKey(roleCode) });
    },
  });

  if (isLoading && !data) {
    return <CompactPageSkeleton ariaLabel="Loading role permissions" blocks={3} />;
  }

  if (!data) return null;

  function toggleCell(areaKey: string, action: (typeof ACTIONS)[number]) {
    if (!data?.can_save) return;
    setDraft((prev) => {
      const base = prev ?? data!.areas;
      return base.map((area) => {
        if (area.area_key !== areaKey) return area;
        return {
          ...area,
          cells: area.cells.map((cell) =>
            cell.action === action ? { ...cell, allowed: !cell.allowed } : cell,
          ),
        };
      });
    });
  }

  return (
    <div className="min-w-0 space-y-5">
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href="/users?tab=roles" className="text-sm font-medium text-[#2563eb] hover:underline">
            ← Roles
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">
              {data.role_label} · permissions
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
              <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden />
              {data.user_count} users
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#94a3b8]"
          >
            Duplicate role
          </button>
          {data.can_save ? (
            <button
              type="button"
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
              className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
            >
              {saveMutation.isPending ? "Saving…" : "Save role"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-sm text-[#1e40af]">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>{data.info_banner}</p>
      </div>

      <div className={cn(saShell.card, "overflow-x-auto p-0")}>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#f1f5f9] text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">
              <th className="px-5 py-3">Area</th>
              {ACTIONS.map((action) => (
                <th key={action} className="px-3 py-3 text-center capitalize">
                  {action}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {areas.map((area) => (
              <tr key={area.area_key} className="border-b border-[#f8fafc]">
                <td className="px-5 py-3.5 font-medium text-[#334155]">{area.area_label}</td>
                {ACTIONS.map((action) => {
                  const cell = area.cells.find((c) => c.action === action);
                  const allowed = cell?.allowed ?? false;
                  const hasMapping = Boolean(cell);
                  return (
                    <td key={action} className="px-3 py-3.5 text-center">
                      {hasMapping ? (
                        <button
                          type="button"
                          disabled={!data.can_save}
                          onClick={() => toggleCell(area.area_key, action)}
                          className={cn(
                            "inline-flex size-5 items-center justify-center rounded border transition-colors",
                            allowed
                              ? "border-[#2563eb] bg-[#2563eb] text-white"
                              : "border-[#e2e8f0] bg-white text-transparent hover:border-[#cbd5e1]",
                            !data.can_save && "cursor-default opacity-80",
                          )}
                          aria-pressed={allowed}
                          aria-label={`${area.area_label} ${action}`}
                        >
                          ✓
                        </button>
                      ) : (
                        <span className="text-[#e2e8f0]">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}