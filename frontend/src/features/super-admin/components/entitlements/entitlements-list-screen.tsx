"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  fetchEntitlementsGrantForm,
  fetchEntitlementsPage,
  grantEntitlementOverride,
  revokeEntitlementOverride,
} from "@/features/super-admin/api/entitlements-page";
import { CollegeCell, avatarColorForKey } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { EntitlementsGrantModal } from "@/features/super-admin/components/entitlements/entitlements-grant-modal";
import { EntitlementsRevokeModal } from "@/features/super-admin/components/entitlements/entitlements-revoke-modal";
import {
  EntitlementsLegend,
  EntitlementsMatrixCellView,
} from "@/features/super-admin/components/entitlements/entitlements-matrix-cell";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type {
  EntitlementsActiveOverrideRow,
  EntitlementsPageQuery,
} from "@/features/super-admin/types/entitlements-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HISTORY_TONE: Record<string, string> = {
  positive: "bg-[#22c55e]",
  negative: "bg-[#ef4444]",
  warning: "bg-[#f59e0b]",
  neutral: "bg-[#94a3b8]",
};

export function EntitlementsListScreen() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const tenantIdParam = searchParams.get("tenant_id") ?? "";

  const [searchDraft, setSearchDraft] = useState("");
  const [planCode, setPlanCode] = useState("");
  const [moduleCode, setModuleCode] = useState("");
  const [grantOpen, setGrantOpen] = useState(false);
  const [grantError, setGrantError] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<EntitlementsActiveOverrideRow | null>(null);
  const [revokeError, setRevokeError] = useState<string | null>(null);
  const [overrideMenuId, setOverrideMenuId] = useState<string | null>(null);

  const filters: EntitlementsPageQuery = useMemo(
    () => ({
      search: searchDraft || undefined,
      plan_code: planCode || undefined,
      module_code: moduleCode || undefined,
      tenant_id: tenantIdParam || undefined,
      limit: 50,
      offset: 0,
    }),
    [searchDraft, planCode, moduleCode, tenantIdParam],
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.entitlementsPage(filters),
    queryFn: () => fetchEntitlementsPage(filters),
  });

  const grantFormQuery = useQuery({
    queryKey: superAdminQueryKeys.entitlementsGrantForm(),
    queryFn: fetchEntitlementsGrantForm,
    enabled: grantOpen,
  });

  const grantMutation = useMutation({
    mutationFn: grantEntitlementOverride,
    onSuccess: async () => {
      setGrantOpen(false);
      setGrantError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "entitlements-page"] });
    },
    onError: (e) => setGrantError(e instanceof Error ? e.message : "Could not grant access"),
  });

  const revokeMutation = useMutation({
    mutationFn: revokeEntitlementOverride,
    onSuccess: async () => {
      setRevokeTarget(null);
      setRevokeError(null);
      setOverrideMenuId(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "entitlements-page"] });
    },
    onError: (e) => setRevokeError(e instanceof Error ? e.message : "Could not revoke override"),
  });

  if (isLoading && !data) return <Shimmer className="h-[560px] w-full rounded-xl" />;

  return (
    <div className="min-w-0 space-y-6">
      <EntitlementsGrantModal
        open={grantOpen}
        pending={grantMutation.isPending}
        form={grantFormQuery.data}
        defaultTenantId={tenantIdParam || undefined}
        error={grantError ?? (grantFormQuery.isError ? "Could not load form" : null)}
        onClose={() => {
          if (!grantMutation.isPending) {
            setGrantOpen(false);
            setGrantError(null);
          }
        }}
        onSubmit={(payload) => grantMutation.mutate(payload)}
      />
      <EntitlementsRevokeModal
        open={revokeTarget !== null}
        pending={revokeMutation.isPending}
        row={revokeTarget}
        error={revokeError}
        onClose={() => {
          if (!revokeMutation.isPending) {
            setRevokeTarget(null);
            setRevokeError(null);
          }
        }}
        onConfirm={() => {
          if (revokeTarget) revokeMutation.mutate(revokeTarget.override_id);
        }}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-6">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Module entitlements</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64748b]">
            Entitlements come from the plan, paid add-ons, or time-boxed overrides.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGrantOpen(true)}
          className="inline-flex h-10 shrink-0 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
        >
          Grant override
        </button>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Failed to load entitlements"}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      <div className={cn(saShell.card, "flex flex-col gap-3 p-4 lg:flex-row lg:items-center")}>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
          <input
            className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white pl-9 pr-3 text-sm"
            placeholder="Search colleges…"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </div>
        <select
          className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#334155]"
          value={planCode}
          onChange={(e) => setPlanCode(e.target.value)}
        >
          {(data?.filters.plan_options ?? [{ value: "", label: "Plan" }]).map((o) => (
            <option key={o.value || "all"} value={o.value}>
              {o.value === "" ? "Plan" : o.label}
            </option>
          ))}
        </select>
        <select
          className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#334155]"
          value={moduleCode}
          onChange={(e) => setModuleCode(e.target.value)}
        >
          {(data?.filters.module_options ?? [{ value: "", label: "Module" }]).map((o) => (
            <option key={o.value || "all"} value={o.value}>
              {o.value === "" ? "Module" : o.label}
            </option>
          ))}
        </select>
      </div>

      <div className={cn(saShell.card, "overflow-x-auto")}>
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
            <tr>
              <th className="min-w-[220px] px-4 py-3">College</th>
              {(data?.columns ?? []).map((col) => (
                <th key={col.code} className="px-3 py-3 text-center">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {(data?.rows ?? []).map((row) => (
              <tr key={row.tenant_id} className="hover:bg-[#fafbfc]">
                <td className="px-4 py-3">
                  <CollegeCell
                    tenantId={row.tenant_id}
                    name={row.college_name}
                    subtitle={row.plan_label}
                    initials={row.college_initials}
                    href={`/tenants/${encodeURIComponent(row.tenant_id)}`}
                  />
                </td>
                {(data?.columns ?? []).map((col) => (
                  <td key={`${row.tenant_id}-${col.code}`} className="px-3 py-3 text-center">
                    <EntitlementsMatrixCellView cell={row.cells[col.code] ?? { status: "excluded" }} />
                  </td>
                ))}
              </tr>
            ))}
            {!data?.rows?.length ? (
              <tr>
                <td colSpan={(data?.columns?.length ?? 0) + 1} className="px-4 py-10 text-center text-sm text-[#64748b]">
                  No colleges match your filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <EntitlementsLegend />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Active overrides</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs font-medium text-[#64748b]">
                <tr>
                  {["College", "Module", "Granted by", "Expires", "Reason", ""].map((h) => (
                    <th key={h || "actions"} className="border-b border-[#f1f5f9] px-2 py-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {(data?.active_overrides ?? []).map((row) => (
                  <tr key={row.override_id}>
                    <td className="px-2 py-3">
                      <span className="line-clamp-1 font-medium text-[#334155]">{row.college_name}</span>
                    </td>
                    <td className="px-2 py-3 text-[#64748b]">{row.module_label}</td>
                    <td className="px-2 py-3">
                      {row.granted_by_name ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="flex size-7 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                            style={{ backgroundColor: avatarColorForKey(row.granted_by_name) }}
                          >
                            {row.granted_by_initials}
                          </span>
                          {row.granted_by_name}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-[#64748b]">{row.expires_display}</td>
                    <td className="max-w-[140px] truncate px-2 py-3 text-[#64748b]" title={row.reason}>
                      {row.reason}
                    </td>
                    <td className="relative px-2 py-3 text-right">
                      <button
                        type="button"
                        className="inline-flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
                        title="Actions"
                        aria-expanded={overrideMenuId === row.override_id}
                        aria-haspopup="menu"
                        disabled={revokeMutation.isPending}
                        onClick={() =>
                          setOverrideMenuId((id) => (id === row.override_id ? null : row.override_id))
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                      {overrideMenuId === row.override_id ? (
                        <>
                          <button
                            type="button"
                            className="fixed inset-0 z-10 cursor-default"
                            aria-label="Close menu"
                            onClick={() => setOverrideMenuId(null)}
                          />
                          <div
                            role="menu"
                            className="absolute right-2 top-full z-20 min-w-[148px] rounded-lg border border-[#e8ecf2] bg-white py-1 shadow-lg"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              className="flex w-full px-3 py-2 text-left text-sm text-[#dc2626] hover:bg-[#fef2f2]"
                              onClick={() => {
                                setOverrideMenuId(null);
                                setRevokeError(null);
                                setRevokeTarget(row);
                              }}
                            >
                              Revoke
                            </button>
                          </div>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
                {!data?.active_overrides?.length ? (
                  <tr>
                    <td colSpan={6} className="px-2 py-8 text-center text-sm text-[#64748b]">
                      No active overrides.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Entitlement change history</h2>
          <ul className="mt-4 space-y-0">
            {(data?.history ?? []).map((evt, idx) => (
              <li key={evt.event_id} className="relative flex gap-3 pb-6 last:pb-0">
                {idx < (data?.history.length ?? 0) - 1 ? (
                  <span className="absolute bottom-0 left-[7px] top-4 w-px bg-[#e2e8f0]" aria-hidden />
                ) : null}
                <span
                  className={cn("relative z-[1] mt-1.5 size-3.5 shrink-0 rounded-full", HISTORY_TONE[evt.tone] ?? HISTORY_TONE.neutral)}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#334155]">{evt.title}</p>
                  <p className="mt-0.5 text-xs text-[#64748b]">{evt.subtitle}</p>
                </div>
                <span className="shrink-0 text-xs text-[#94a3b8]">{evt.date_display}</span>
              </li>
            ))}
            {!data?.history?.length ? (
              <li className="py-6 text-center text-sm text-[#64748b]">No entitlement changes recorded yet.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}