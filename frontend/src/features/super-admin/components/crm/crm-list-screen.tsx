"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { createCrmLead, fetchCrmPage } from "@/features/super-admin/api/crm-page";
import { CollegeCell, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { CrmColumnModal } from "@/features/super-admin/components/crm/crm-column-modal";
import { CrmLeadBoardCardView } from "@/features/super-admin/components/crm/crm-lead-board-card";
import { CrmNewLeadDrawer } from "@/features/super-admin/components/crm/crm-new-lead-drawer";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { CrmBoardColumn, CrmPageFiltersQuery } from "@/features/super-admin/types/crm-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLUMN_DOT: Record<string, string> = {
  new: "bg-[#2563eb]",
  qualified: "bg-[#3b82f6]",
  demo: "bg-[#a855f7]",
  proposal: "bg-[#f59e0b]",
  negotiation: "bg-[#ea580c]",
};

export function CrmListScreen() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"board" | "table">("board");
  const [searchDraft, setSearchDraft] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [source, setSource] = useState("");
  const [region, setRegion] = useState("");
  const [offset, setOffset] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [columnModal, setColumnModal] = useState<CrmBoardColumn | null>(null);

  const filters: CrmPageFiltersQuery = useMemo(
    () => ({
      search: searchDraft,
      owner_id: ownerId || undefined,
      source: source || undefined,
      region: region || undefined,
      limit: 10,
      offset,
    }),
    [searchDraft, ownerId, source, region, offset],
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: superAdminQueryKeys.crmPage(filters),
    queryFn: () => fetchCrmPage(filters),
  });

  const createMutation = useMutation({
    mutationFn: createCrmLead,
    onSuccess: async () => {
      setDrawerOpen(false);
      setCreateError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "crm-page"] });
    },
    onError: (e) => setCreateError(e instanceof Error ? e.message : "Could not create lead"),
  });

  if (isLoading && !data) {
    return <Shimmer className="h-[480px] w-full rounded-xl" />;
  }

  const page = data;
  const newBadge = page?.controls.new_leads_this_month ?? 0;

  return (
    <div className="min-w-0 space-y-5">
      <CrmNewLeadDrawer
        open={drawerOpen}
        pending={createMutation.isPending}
        filters={page?.filters}
        error={createError}
        onClose={() => {
          if (!createMutation.isPending) {
            setDrawerOpen(false);
            setCreateError(null);
          }
        }}
        onSubmit={(payload) => createMutation.mutate(payload)}
      />
      <CrmColumnModal open={Boolean(columnModal)} column={columnModal} filters={filters} onClose={() => setColumnModal(null)} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Leads &amp; CRM</h1>
            {newBadge > 0 ? (
              <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
                {newBadge} new
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-[#64748b]">
            Pipeline of prospective institutions, from first contact to signed contract.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]" disabled>
            Import leads
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            New lead
          </button>
        </div>
      </div>

      {page?.kpis?.length ? (
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {page.kpis.map((kpi) => (
            <PlatformKpiCard key={kpi.key} kpi={kpi} />
          ))}
        </div>
      ) : null}

      <div className={cn(saShell.card, "flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between")}>
        <label className="relative block min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
          <input
            className="h-10 w-full rounded-lg border border-[#e2e8f0] pl-9 pr-3 text-sm"
            placeholder="Search leads…"
            value={searchDraft}
            onChange={(e) => {
              setSearchDraft(e.target.value);
              setOffset(0);
            }}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <SelectFilter label="Owner" value={ownerId} options={page?.filters.owners ?? []} onChange={(v) => { setOwnerId(v); setOffset(0); }} />
          <SelectFilter label="Source" value={source} options={page?.filters.sources ?? []} onChange={(v) => { setSource(v); setOffset(0); }} />
          <SelectFilter label="Region" value={region} options={page?.filters.regions ?? []} onChange={(v) => { setRegion(v); setOffset(0); }} />
        </div>
        <div className="flex rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-0.5">
          {(["board", "table"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-semibold capitalize",
                view === mode ? "bg-white text-[#0f172a] shadow-sm" : "text-[#64748b]",
              )}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load CRM."}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>Retry</Button>
        </p>
      ) : null}

      {isFetching ? <p className="text-xs text-[#94a3b8]">Refreshing…</p> : null}

      {view === "board" ? (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-[1100px] gap-4">
            {page?.columns.map((column) => (
              <section key={column.key} className="flex w-[220px] shrink-0 flex-col gap-3">
                <header className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", COLUMN_DOT[column.dot_tone] ?? "bg-[#94a3b8]")} />
                  <h2 className="text-sm font-semibold text-[#0f172a]">{column.label}</h2>
                  <span className="text-xs text-[#94a3b8]">{column.total_count}</span>
                  {column.total_count > column.cards.length ? (
                    <button type="button" onClick={() => setColumnModal(column)} className="ml-auto text-xs font-semibold text-[#2563eb]">
                      View all
                    </button>
                  ) : null}
                </header>
                <div className="flex flex-col gap-3">
                  {column.cards.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#e2e8f0] px-3 py-8 text-center text-xs text-[#94a3b8]">No leads</p>
                  ) : (
                    column.cards.map((card) => <CrmLeadBoardCardView key={card.lead_id} card={card} />)
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      ) : (
        <div className={cn(saShell.card, "overflow-hidden")}>
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
              <tr>
                {["Institution", "Stage", "Value", "Owner", "Source", "Next step", "Updated"].map((h) => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {(page?.table_rows ?? []).map((row) => (
                <tr key={row.lead_id} className="hover:bg-[#fafbfc]">
                  <td className="px-4 py-3">
                    <CollegeCell
                      tenantId={row.lead_id}
                      name={row.college_name}
                      subtitle={row.location_display}
                      initials={row.avatar_initials}
                      href={`/crm/${encodeURIComponent(row.lead_id)}`}
                    />
                  </td>
                  <td className="px-4 py-3"><DotPill label={row.stage_label} tone={row.stage_tone} /></td>
                  <td className="px-4 py-3 font-medium text-[#334155]">{row.value_display}</td>
                  <td className="px-4 py-3 text-[#334155]">{row.owner_name ?? "—"}</td>
                  <td className="px-4 py-3 text-[#64748b]">{row.source_label}</td>
                  <td className="px-4 py-3 text-[#64748b]">{row.next_step_label}</td>
                  <td className="px-4 py-3 text-[#94a3b8]">{row.updated_relative}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] px-4 py-3 text-sm text-[#64748b]">
            <span>
              Showing {page?.table_rows.length ? offset + 1 : 0}–{offset + (page?.table_rows.length ?? 0)} of {page?.table_total ?? 0}
            </span>
            <div className="flex gap-2">
              <button type="button" disabled={offset <= 0} className="h-8 rounded-lg border px-3 disabled:opacity-50" onClick={() => setOffset(Math.max(0, offset - 10))}>Previous</button>
              <button type="button" disabled={offset + 10 >= (page?.table_total ?? 0)} className="h-8 rounded-lg border px-3 disabled:opacity-50" onClick={() => setOffset(offset + 10)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#334155]"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
    >
      {options.map((o) => (
        <option key={`${label}-${o.value}`} value={o.value}>
          {label}: {o.label}
        </option>
      ))}
    </select>
  );
}