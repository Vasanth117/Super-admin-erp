"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchHelpdeskPage } from "@/features/super-admin/api/helpdesk-page";
import { CollegeCell } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { HelpdeskNewTicketModal } from "@/features/super-admin/components/helpdesk/helpdesk-new-ticket-modal";
import {
  CommanderAvatar,
  StatusPill,
} from "@/features/super-admin/components/incidents/incidents-shared";
import { KpiTabsFiltersTableSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import {
  PlatformKpiCard,
  type PlatformKpiCardModel,
} from "@/features/super-admin/components/shared/platform-kpi-card";
import {
  PageHeaderStatusPill,
  PlatformPageHeader,
} from "@/features/super-admin/components/shared/platform-page-header";
import { helpdeskPageKey } from "@/features/super-admin/query-keys";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import type { HelpdeskFilterOption, HelpdeskKpiCard } from "@/features/super-admin/types/platform-helpdesk-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const HELPDESK_SUBTITLE =
  "Platform support tickets from colleges, SLAs, and operator assignments.";

const SLA_TEXT: Record<string, string> = {
  danger: "text-[#dc2626] font-medium",
  success: "text-[#15803d]",
  muted: "text-[#64748b]",
};

function toPlatformKpi(kpi: HelpdeskKpiCard): PlatformKpiCardModel {
  const tone =
    kpi.trend_tone === "success"
      ? "positive"
      : kpi.trend_tone === "danger"
        ? "negative"
        : "muted";
  const direction =
    kpi.trend_direction === "up" || kpi.trend_direction === "down"
      ? kpi.trend_direction
      : tone === "positive"
        ? "down"
        : tone === "negative"
          ? "up"
          : "neutral";
  return {
    key: kpi.key,
    label: kpi.label,
    display_value: kpi.value,
    icon_key: kpi.icon_key,
    trend_label: kpi.trend_label,
    trend_direction: direction,
    trend_tone: tone,
  };
}

function HelpdeskFilterSelect({
  placeholder,
  value,
  options,
  onChange,
}: {
  placeholder: string;
  value: string;
  options: HelpdeskFilterOption[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative min-w-[120px]">
      <select
        className={cn(
          "h-10 w-full cursor-pointer appearance-none rounded-lg border border-[#e2e8f0] bg-white pl-3 pr-8 text-sm text-[#334155] shadow-sm outline-none",
          "hover:bg-[#fafbfc] focus:border-[#93c5fd] focus:ring-2 focus:ring-[#dbeafe]",
          !value && "text-[#64748b]",
        )}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-[#334155]">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]"
        aria-hidden
      />
    </div>
  );
}

export function HelpdeskPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "my_queue";
  const qFromUrl = searchParams.get("q") ?? "";
  const priority = searchParams.get("priority") ?? "";
  const collegeId = searchParams.get("college_id") ?? "";
  const category = searchParams.get("category") ?? "";
  const [searchDraft, setSearchDraft] = useState(qFromUrl);
  const [newTicketOpen, setNewTicketOpen] = useState(false);

  useEffect(() => {
    setSearchDraft(qFromUrl);
  }, [qFromUrl]);

  const filterKey = useMemo(
    () => ({ tab, q: qFromUrl, priority, college_id: collegeId, category }),
    [tab, qFromUrl, priority, collegeId, category],
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: helpdeskPageKey(filterKey),
    queryFn: () => fetchHelpdeskPage(filterKey),
    meta: { suppressErrorModal: true },
  });

  function pushFilters(patch: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    router.push(`/helpdesk?${params.toString()}`);
  }

  function setTab(next: string) {
    pushFilters({ tab: next });
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchDraft.trim();
      if (next === qFromUrl.trim()) return;
      pushFilters({ q: next || undefined });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchDraft, qFromUrl]);

  if (isLoading && !data) {
    return (
      <KpiTabsFiltersTableSkeleton
        ariaLabel="Loading helpdesk"
        headerBadge
        tabs={4}
        filters={3}
        tableRows={8}
      />
    );
  }

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Support & helpdesk</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const activeTab = data?.active_tab ?? tab;
  const openCount = data?.open_count ?? 0;

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      {newTicketOpen && data?.can_manage ? (
        <HelpdeskNewTicketModal
          colleges={data.filters.colleges}
          categories={data.filters.categories}
          onClose={() => setNewTicketOpen(false)}
          onCreated={(id) => router.push(`/helpdesk/${id}`)}
        />
      ) : null}

      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Support & helpdesk"}
        subtitle={data?.page_subtitle ?? HELPDESK_SUBTITLE}
        badge={
          <PageHeaderStatusPill dotClassName="bg-[#3b82f6]">
            {openCount.toLocaleString()} open
          </PageHeaderStatusPill>
        }
        actions={
          data?.can_manage ? (
            <Button type="button" className={helpdeskPrimaryButtonClass} onClick={() => setNewTicketOpen(true)}>
              New ticket
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {(data?.kpis ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={toPlatformKpi(kpi)} />
        ))}
      </div>

      <div className="flex w-full flex-wrap gap-1 border-b border-[#e2e8f0]">
        {(data?.tabs ?? []).map((item) => {
          const active = item.tab_key === activeTab;
          const hideCount = item.tab_key === "resolved" && item.count === 0;
          return (
            <button
              key={item.tab_key}
              type="button"
              onClick={() => setTab(item.tab_key)}
              className={cn(
                "mb-[-1px] inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13px] transition-colors",
                active
                  ? "border-[#2563eb] font-semibold text-[#2563eb]"
                  : "border-transparent font-medium text-[#64748b] hover:text-[#334155]",
              )}
            >
              {item.label}
              {!hideCount ? (
                active ? (
                  <span className="rounded-full bg-[#eff6ff] px-1.5 py-px text-[11px] font-semibold leading-none text-[#2563eb]">
                    {item.count}
                  </span>
                ) : (
                  <span className="font-medium text-[#94a3b8]">({item.count})</span>
                )
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
          <Input
            type="search"
            placeholder="Search tickets..."
            className="h-10 border-[#e2e8f0] bg-white pl-9 shadow-sm"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            aria-busy={isFetching}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <HelpdeskFilterSelect
            placeholder="Priority"
            value={priority}
            options={data?.filters.priorities ?? []}
            onChange={(v) => pushFilters({ priority: v || undefined })}
          />
          <HelpdeskFilterSelect
            placeholder="College"
            value={collegeId}
            options={data?.filters.colleges ?? []}
            onChange={(v) => pushFilters({ college_id: v || undefined })}
          />
          <HelpdeskFilterSelect
            placeholder="Category"
            value={category}
            options={data?.filters.categories ?? []}
            onChange={(v) => pushFilters({ category: v || undefined })}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">College</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">SLA</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {(data?.ticket_rows ?? []).map((row) => (
              <tr key={row.ticket_id} className="border-b border-[#f8fafc] last:border-0 hover:bg-[#fafbfc]">
                <td className="px-4 py-3.5">
                  <Link href={row.href} className="font-medium text-[#0f172a] hover:text-[#2563eb]">
                    <span className="text-[#64748b]">{row.ticket_number}</span>
                    <span className="text-[#334155]"> · {row.subject}</span>
                  </Link>
                </td>
                <td className="px-4 py-3.5">
                  <CollegeCell
                    tenantId={row.tenant_id}
                    name={row.college_name}
                    initials={row.college_initials}
                  />
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.priority_label} tone={row.priority_tone} />
                </td>
                <td className="px-4 py-3.5">
                  {row.assignee_name === "Unassigned" ? (
                    <span className="text-sm text-[#94a3b8]">Unassigned</span>
                  ) : (
                    <CommanderAvatar
                      initials={row.assignee_initials}
                      tone={row.assignee_tone}
                      name={row.assignee_name}
                    />
                  )}
                </td>
                <td className={cn("px-4 py-3.5 text-sm", SLA_TEXT[row.sla_tone] ?? SLA_TEXT.muted)}>
                  {row.sla_label}
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.status_label} tone={row.status_tone} />
                </td>
              </tr>
            ))}
            {!data?.ticket_rows.length ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-[#64748b]">
                  No tickets in this tab.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}