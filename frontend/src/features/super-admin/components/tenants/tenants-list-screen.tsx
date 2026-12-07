"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Download,
  MoreVertical,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchTenantsPage, suspendTenant } from "@/features/super-admin/api/tenants-page";
import { TenantsArchiveModal } from "@/features/super-admin/components/tenants/tenants-archive-modal";
import { TenantsRowActionsMenu } from "@/features/super-admin/components/tenants/tenants-row-actions-menu";
import { TenantsSuspendModal } from "@/features/super-admin/components/tenants/tenants-suspend-modal";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import {
  CollegeCell,
  DotPill,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import {
  TenantsFilterDrawer,
  type TenantsDrawerFilters,
} from "@/features/super-admin/components/tenants/tenants-filter-drawer";
import { humanizeApiToken, optionLabel } from "@/features/super-admin/components/tenants/tenants-format";
import { TenantsPageSkeleton } from "@/features/super-admin/components/tenants/tenants-page-skeleton";
import { StorageUsageBar } from "@/features/super-admin/components/tenants/storage-usage-bar";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantsPageFilters } from "@/features/super-admin/types/tenants-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 20, 50] as const;

const filterControlClass =
  "h-10 w-full appearance-none rounded-lg border border-[#e2e8f0] bg-white py-2 pl-3 pr-9 text-[13px] text-[#0f172a] shadow-sm";

type ListFilters = TenantsPageFilters & { limit: number; offset: number };

function emptyDrawerFilters(): TenantsDrawerFilters {
  return {
    plan_code: null,
    status: null,
    state: null,
    institution_type: null,
    renewal_window: null,
  };
}

function ToolbarSelect({
  label,
  value,
  options,
  onChange,
  widthClass,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  widthClass: string;
}) {
  return (
    <label className={cn("relative block shrink-0", widthClass)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(filterControlClass, "cursor-pointer")}
        title={options.find((o) => o.value === value)?.label ?? label}
      >
        {options.map((opt) => (
          <option key={opt.value || "__all"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]"
        aria-hidden
      />
    </label>
  );
}

export function TenantsListScreen() {
  const router = useRouter();
  const [filters, setFilters] = useState<ListFilters>({
    limit: PAGE_SIZES[0],
    offset: 0,
    status_tab: "all",
    search: "",
    plan_code: null,
    status: null,
    state: null,
    institution_type: null,
    renewal_window: null,
  });
  const [searchDraft, setSearchDraft] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerDraft, setDrawerDraft] = useState<TenantsDrawerFilters>(emptyDrawerFilters);
  const queryClient = useQueryClient();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [actionRow, setActionRow] = useState<{
    tenantId: string;
    name: string;
    code: string;
  } | null>(null);
  const [suspendUi, setSuspendUi] = useState({ reason: "", note: "" });
  const [modal, setModal] = useState<"suspend" | "archive" | null>(null);

  const suspendMutation = useMutation({
    mutationFn: (row: { tenantId: string; code: string }) =>
      suspendTenant(row.tenantId, {
        reason: suspendUi.note.trim() || suspendUi.reason || "Suspended by platform admin",
        confirmation: { acknowledged: true, confirmation_phrase: row.code },
      }),
    onSuccess: async () => {
      setModal(null);
      setActionRow(null);
      setSuspendUi({ reason: "", note: "" });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "tenants-page"] });
    },
  });

  useEffect(() => {
    const t = window.setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchDraft.trim()
          ? prev
          : { ...prev, search: searchDraft.trim(), offset: 0 },
      );
    }, 320);
    return () => window.clearTimeout(t);
  }, [searchDraft]);

  const queryKey = useMemo(
    () =>
      superAdminQueryKeys.tenantsPage({
        ...filters,
        search: filters.search || undefined,
      }),
    [filters],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey,
    queryFn: () => fetchTenantsPage(filters),
  });

  const showSkeleton = isLoading || (isFetching && !data);
  const page = data ?? null;

  const patchFilters = (patch: Partial<ListFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch, offset: patch.offset ?? 0 }));
  };

  const applied = page?.applied_filters;
  const filterOptions = page?.filter_options ?? {
    plans: [],
    statuses: [],
    states: [],
    institution_types: [],
    renewal_windows: [],
  };

  const planOptions = useMemo(
    () => [
      { value: "", label: "Plan" },
      ...filterOptions.plans.map((p) => ({
        value: p,
        label: humanizeApiToken(p),
      })),
    ],
    [filterOptions.plans],
  );

  const statusOptions = useMemo(
    () => [
      { value: "", label: "Status" },
      ...filterOptions.statuses.map((s) => ({
        value: s,
        label: humanizeApiToken(s),
      })),
    ],
    [filterOptions.statuses],
  );

  const stateOptions = useMemo(
    () => [
      { value: "", label: "State" },
      ...filterOptions.states.map((s) => ({ value: s, label: s })),
    ],
    [filterOptions.states],
  );

  const renewalOptions = useMemo(
    () => [
      { value: "", label: "Renewal" },
      ...filterOptions.renewal_windows.map((w) => ({
        value: w,
        label: optionLabel(w, "Renewal"),
      })),
    ],
    [filterOptions.renewal_windows],
  );

  const activeChips = useMemo(() => {
    if (!applied) return [];
    const chips: { key: string; label: string }[] = [];
    if (applied.plan_code) {
      chips.push({ key: "plan", label: `Plan: ${humanizeApiToken(applied.plan_code)}` });
    }
    if (applied.status) {
      chips.push({ key: "status", label: `Status: ${humanizeApiToken(applied.status)}` });
    }
    if (applied.state) chips.push({ key: "state", label: `State: ${applied.state}` });
    if (applied.institution_type) {
      chips.push({
        key: "type",
        label: `Type: ${humanizeApiToken(applied.institution_type)}`,
      });
    }
    if (applied.renewal_window) {
      chips.push({
        key: "renewal",
        label: `Renewal: ${optionLabel(applied.renewal_window, "")}`,
      });
    }
    return chips;
  }, [applied]);

  const total = page?.total ?? 0;
  const limit = page?.limit ?? filters.limit;
  const offset = page?.offset ?? filters.offset;
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + limit, total);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.floor(offset / limit) + 1;

  const clearChip = (key: string) => {
    if (key === "plan") patchFilters({ plan_code: null });
    if (key === "status") patchFilters({ status: null });
    if (key === "state") patchFilters({ state: null });
    if (key === "type") patchFilters({ institution_type: null });
    if (key === "renewal") patchFilters({ renewal_window: null });
  };

  const clearAllFilters = () => {
    setSearchDraft("");
    setDrawerDraft(emptyDrawerFilters());
    patchFilters({
      search: "",
      plan_code: null,
      status: null,
      state: null,
      institution_type: null,
      renewal_window: null,
      status_tab: "all",
    });
  };

  const openDrawer = () => {
    setDrawerDraft({
      plan_code: filters.plan_code ?? null,
      status: filters.status ?? null,
      state: filters.state ?? null,
      institution_type: filters.institution_type ?? null,
      renewal_window: filters.renewal_window ?? null,
    });
    setDrawerOpen(true);
  };

  const applyDrawer = () => {
    patchFilters({ ...drawerDraft });
    setDrawerOpen(false);
  };

  if (showSkeleton && !page) {
    return <TenantsPageSkeleton />;
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-2xl lg:text-[26px]">
              Colleges / Tenants
            </h1>
            {page ? (
              <span className="rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-medium text-[#2563eb]">
                {page.total_tenants.toLocaleString()} tenants
              </span>
            ) : null}
          </div>
          <p className="mt-1 max-w-2xl text-sm text-[#64748b]">
            Every institution on the platform, with plan, usage, status and renewal at a glance.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button type="button" variant="outline" className="h-10 border-[#e8ecf2] sm:h-[38px]">
            Bulk import
          </Button>
          <Link
            href="/onboarding/register"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8] sm:h-[38px]"
          >
            Register College
          </Link>
        </div>
      </div>

      {page?.kpis?.length ? (
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-5">
          {page.kpis.map((kpi) => (
            <PlatformKpiCard key={kpi.key} kpi={kpi} />
          ))}
        </div>
      ) : null}

      {page?.tabs?.length ? (
        <StatusTabs
          tabs={page.tabs}
          active={filters.status_tab ?? "all"}
          onSelect={(key: string) => patchFilters({ status_tab: key })}
        />
      ) : null}

      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-full border border-[#e2e8f0] bg-white px-2.5 py-1 text-xs text-[#475569]"
            >
              {chip.label}
              <button
                type="button"
                className="rounded p-0.5 hover:bg-[#f1f5f9]"
                aria-label={`Remove ${chip.label}`}
                onClick={() => clearChip(chip.key)}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            className="text-xs font-medium text-[#2563eb] hover:underline"
            onClick={clearAllFilters}
          >
            Clear all
          </button>
        </div>
      ) : null}

      <div className={cn(saShell.card, "p-3 sm:p-4")}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search colleges</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]"
              aria-hidden
            />
            <input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search by college, code, city or domain"
              className="h-10 w-full rounded-lg border border-[#e2e8f0] bg-white py-2 pl-9 pr-3 text-[13px] text-[#0f172a] shadow-sm"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <ToolbarSelect
              label="Plan"
              value={filters.plan_code ?? ""}
              options={planOptions}
              onChange={(v) => patchFilters({ plan_code: v || null })}
              widthClass="w-[108px]"
            />
            <ToolbarSelect
              label="Status"
              value={filters.status ?? ""}
              options={statusOptions}
              onChange={(v) => patchFilters({ status: v || null })}
              widthClass="w-[116px]"
            />
            <ToolbarSelect
              label="State"
              value={filters.state ?? ""}
              options={stateOptions}
              onChange={(v) => patchFilters({ state: v || null })}
              widthClass="w-[108px]"
            />
            <ToolbarSelect
              label="Renewal"
              value={filters.renewal_window ?? ""}
              options={renewalOptions}
              onChange={(v) => patchFilters({ renewal_window: v || null })}
              widthClass="w-[124px]"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-10 shrink-0 border-[#e2e8f0]"
              aria-label="More filters"
              onClick={openDrawer}
            >
              <SlidersHorizontal className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2 border-[#e2e8f0] px-3"
            >
              <Download className="size-4" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load colleges."}
          <Button type="button" variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      {page && page.rows.length === 0 ? (
        <EmptyTenantsState
          search={applied?.search}
          onClearSearch={() => {
            setSearchDraft("");
            clearAllFilters();
          }}
        />
      ) : null}

      {page && page.rows.length > 0 ? (
        <div className={cn(saShell.card, "overflow-hidden")}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">Staff</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 min-w-[140px]">Storage</th>
                  <th className="px-4 py-3">Renewal</th>
                  <th className="w-12 px-2 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {page.rows.map((row) => (
                  <tr key={row.tenant_id} className="hover:bg-[#fafbfc]">
                    <td className="px-4 py-3 align-middle">
                      <input type="checkbox" className="size-4 rounded border-[#cbd5e1]" />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <CollegeCell
                        tenantId={row.tenant_id}
                        name={row.name}
                        subtitle={row.subtitle}
                        initials={row.avatar_initials}
                        href={`/tenants/${row.tenant_id}`}
                      />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      {row.plan_label ? (
                        <DotPill
                          label={row.plan_label}
                          tone={row.plan_tone}
                          variant="plan"
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle text-right tabular-nums text-[#334155]">
                      {row.student_count.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 align-middle text-right tabular-nums text-[#334155]">
                      {row.staff_count.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <DotPill label={row.status_label} tone={row.status_tone} />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <StorageUsageBar
                        percent={row.storage_percent}
                        tone={row.storage_tone}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle text-[#334155]">
                      {row.renewal_display ?? "—"}
                    </td>
                    <td className="px-2 py-3 align-middle">
                      <button
                        type="button"
                        className="rounded-lg p-2 text-[#64748b] hover:bg-[#f1f5f9]"
                        aria-label="Row actions"
                        aria-expanded={openMenuId === row.tenant_id}
                        onClick={(e) => {
                          const btn = e.currentTarget;
                          if (openMenuId === row.tenant_id) {
                            setOpenMenuId(null);
                            setMenuAnchorEl(null);
                          } else {
                            setMenuAnchorEl(btn);
                            setOpenMenuId(row.tenant_id);
                          }
                        }}
                      >
                        <MoreVertical className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <TenantsPaginationFooter
            from={from}
            to={to}
            total={total}
            limit={limit}
            currentPage={currentPage}
            totalPages={totalPages}
            onLimit={(nextLimit: number) => patchFilters({ limit: nextLimit, offset: 0 })}
            onPage={(pageNum: number) => patchFilters({ offset: (pageNum - 1) * limit })}
          />
        </div>
      ) : null}

      <TenantsFilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        totalHint={page?.total_tenants ?? 0}
        options={filterOptions}
        draft={drawerDraft}
        onChange={setDrawerDraft}
        onApply={applyDrawer}
        onClear={() => setDrawerDraft(emptyDrawerFilters())}
      />

      {openMenuId && menuAnchorEl ? (
        <TenantsRowActionsMenu
          tenantId={openMenuId}
          anchorEl={menuAnchorEl}
          onClose={() => {
            setOpenMenuId(null);
            setMenuAnchorEl(null);
          }}
          onSuspend={() => {
            const row = page?.rows.find((r) => r.tenant_id === openMenuId);
            if (!row) return;
            setActionRow({
              tenantId: row.tenant_id,
              name: row.name,
              code: row.code,
            });
            setModal("suspend");
          }}
          onArchive={() => {
            const row = page?.rows.find((r) => r.tenant_id === openMenuId);
            if (!row) return;
            setActionRow({
              tenantId: row.tenant_id,
              name: row.name,
              code: row.code,
            });
            setModal("archive");
          }}
        />
      ) : null}

      {modal === "suspend" && actionRow ? (
        <TenantsSuspendModal
          collegeName={actionRow.name}
          reason={suspendUi.reason}
          note={suspendUi.note}
          onReasonChange={(reason) => setSuspendUi((s) => ({ ...s, reason }))}
          onNoteChange={(note) => setSuspendUi((s) => ({ ...s, note }))}
          onClose={() => {
            setModal(null);
            setActionRow(null);
            setSuspendUi({ reason: "", note: "" });
          }}
          onConfirm={() => suspendMutation.mutate(actionRow)}
          pending={suspendMutation.isPending}
          error={suspendMutation.error}
        />
      ) : null}

      {modal === "archive" && actionRow ? (
        <TenantsArchiveModal
          collegeName={actionRow.name}
          tenantCode={actionRow.code}
          onClose={() => {
            setModal(null);
            setActionRow(null);
          }}
          onConfirm={() => {
            router.push(
              `/lifecycle?tenant_id=${encodeURIComponent(actionRow.tenantId)}&tenant_code=${encodeURIComponent(actionRow.code)}`,
            );
            setModal(null);
            setActionRow(null);
          }}
        />
      ) : null}
    </div>
  );
}

function StatusTabs({
  tabs,
  active,
  onSelect,
}: {
  tabs: { key: string; label: string; count: number }[];
  active: string;
  onSelect: (key: string) => void;
}) {
  return (
    <div className="overflow-x-auto border-b border-[#e2e8f0]">
      <div className="flex min-w-max gap-6 px-1">
        {tabs.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelect(tab.key)}
              className={cn(
                "border-b-2 pb-3 text-sm font-medium transition-colors",
                isActive
                  ? "border-[#2563eb] text-[#2563eb]"
                  : "border-transparent text-[#64748b] hover:text-[#334155]",
              )}
            >
              {tab.label}{" "}
              <span className="font-normal text-[#94a3b8]">{tab.count.toLocaleString()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EmptyTenantsState({
  search,
  onClearSearch,
}: {
  search?: string | null;
  onClearSearch: () => void;
}) {
  const q = search?.trim();
  return (
    <div className={cn(saShell.card, "flex flex-col items-center px-6 py-16 text-center")}>
      <span className="flex size-14 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
        <Search className="size-6" aria-hidden />
      </span>
      <p className="mt-4 text-lg font-semibold text-[#0f172a]">
        {q ? `No colleges match “${q}”` : "No colleges match your filters"}
      </p>
      <p className="mt-2 max-w-md text-sm text-[#64748b]">
        Check the spelling or clear filters. If this is a new institution, register it to start
        onboarding.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" onClick={onClearSearch}>
          Clear search
        </Button>
        <Link
          href="/onboarding"
          className="inline-flex h-9 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8]"
        >
          Register College
        </Link>
      </div>
    </div>
  );
}

function TenantsPaginationFooter({
  from,
  to,
  total,
  limit,
  currentPage,
  totalPages,
  onLimit,
  onPage,
}: {
  from: number;
  to: number;
  total: number;
  limit: number;
  currentPage: number;
  totalPages: number;
  onLimit: (n: number) => void;
  onPage: (n: number) => void;
}) {
  const pages = paginationRange(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-3 border-t border-[#f1f5f9] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#64748b]">
        Showing {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()} colleges
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-[#64748b]">
          Rows
          <select
            value={limit}
            onChange={(e) => onLimit(Number(e.target.value))}
            className="h-8 rounded-md border border-[#e2e8f0] px-2 text-[13px]"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => onPage(currentPage - 1)}
          >
            Previous
          </Button>
          {pages.map((p, i) =>
            p === "…" ? (
              <span key={`ellipsis-${i}`} className="px-1 text-[#94a3b8]">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPage(p)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md text-sm",
                  p === currentPage
                    ? "bg-[#2563eb] font-medium text-white"
                    : "text-[#475569] hover:bg-[#f1f5f9]",
                )}
              >
                {p}
              </button>
            ),
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => onPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function paginationRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const out: (number | "…")[] = [1];
  if (current > 3) out.push("…");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p += 1) {
    out.push(p);
  }
  if (current < total - 2) out.push("…");
  out.push(total);
  return out;
}