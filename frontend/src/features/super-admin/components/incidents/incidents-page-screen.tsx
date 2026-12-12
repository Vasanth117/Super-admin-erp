"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { fetchIncidentsPage } from "@/features/super-admin/api/incidents-page";
import { DeclareIncidentModal } from "@/features/super-admin/components/incidents/declare-incident-modal";
import {
  CommanderAvatar,
  MaintenanceCalendarIcon,
  StatusPill,
} from "@/features/super-admin/components/incidents/incidents-shared";
import { ScheduleMaintenanceDrawer } from "@/features/super-admin/components/incidents/schedule-maintenance-drawer";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { incidentsPageKey } from "@/features/super-admin/query-keys";
import type { IncidentsListRow, MaintenanceListRow } from "@/features/super-admin/types/platform-incidents-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function IncidentsPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "open";
  const [declareOpen, setDeclareOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: incidentsPageKey(tab),
    queryFn: () => fetchIncidentsPage(tab),
    meta: { suppressErrorModal: true },
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.push(`/incidents?${params.toString()}`);
  }

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full min-w-0 rounded-xl" />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Incidents & maintenance</p>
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
    <div className="min-w-0 w-full max-w-none space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[28px] font-semibold leading-9 tracking-tight text-[#0f172a]">
              {data?.page_title ?? "Incidents & maintenance"}
            </h1>
            {openCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-2.5 py-0.5 text-xs font-medium text-[#2563eb]">
                <span className="size-2 rounded-full bg-[#3b82f6]" />
                {openCount} open
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 max-w-[706px] text-sm text-[#64748b]">{data?.page_subtitle}</p>
        </div>
        {data?.can_manage ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10 min-w-0 border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#0f172a] shadow-none hover:bg-[#f8fafc]"
              onClick={() => setScheduleOpen(true)}
            >
              Schedule maintenance
            </Button>
            <Button
              type="button"
              className="h-10 min-w-0 border-transparent bg-[#2563eb] px-4 text-sm font-medium text-white shadow-none hover:bg-[#1d4ed8]"
              onClick={() => setDeclareOpen(true)}
            >
              Declare incident
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex w-full flex-wrap gap-1 border-b border-[#e2e8f0]">
        {(data?.tabs ?? []).map((item) => {
          const active = item.tab_key === activeTab;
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
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[11px] font-medium leading-none",
                  active ? "bg-[#eff6ff] text-[#2563eb]" : "bg-[#f1f5f9] text-[#64748b]",
                )}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "open" || activeTab === "resolved" ? (
        <IncidentsTable rows={data?.incident_rows ?? []} />
      ) : null}

      {activeTab === "maintenance" ? (
        <MaintenanceList items={data?.maintenance_rows ?? []} />
      ) : null}

      {activeTab === "status" ? (
        <StatusPageView
          components={data?.status_components ?? []}
          updates={data?.status_updates ?? []}
        />
      ) : null}

      {activeTab === "open" && (data?.upcoming_maintenance?.length ?? 0) > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[#0f172a]">Upcoming maintenance</h2>
          <MaintenanceList items={data?.upcoming_maintenance ?? []} />
        </section>
      ) : null}

      {declareOpen ? (
        <DeclareIncidentModal
          onClose={() => setDeclareOpen(false)}
          onDeclared={(id) => router.push(`/incidents/${id}`)}
        />
      ) : null}
      {scheduleOpen ? (
        <ScheduleMaintenanceDrawer
          onClose={() => setScheduleOpen(false)}
          onScheduled={() => setTab("maintenance")}
        />
      ) : null}
    </div>
  );
}

function IncidentsTable({ rows }: { rows: IncidentsListRow[] }) {
  if (!rows.length) {
    return (
      <div className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-12 text-center text-sm text-[#64748b]">
        No incidents in this tab.
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
          <tr>
            <th className="px-4 py-3">Incident</th>
            <th className="px-4 py-3">Severity</th>
            <th className="px-4 py-3">Affected</th>
            <th className="px-4 py-3">Commander</th>
            <th className="px-4 py-3">Started</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.incident_id} className="border-b border-[#f8fafc] last:border-0">
              <td className="px-4 py-3.5">
                <Link href={row.href} className="font-medium text-[#0f172a] hover:text-[#2563eb]">
                  {row.display_title}
                </Link>
              </td>
              <td className="px-4 py-3.5">
                <StatusPill label={row.severity_label} tone={row.severity_tone} />
              </td>
              <td className="px-4 py-3.5 text-[#64748b]">{row.affected_label}</td>
              <td className="px-4 py-3.5">
                <CommanderAvatar
                  initials={row.commander_initials}
                  tone={row.commander_tone}
                  name={row.commander_name}
                />
              </td>
              <td className="px-4 py-3.5 text-[#64748b]">{row.started_label}</td>
              <td className="px-4 py-3.5">
                <StatusPill label={row.status_label} tone={row.status_tone} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MaintenanceList({ items }: { items: MaintenanceListRow[] }) {
  if (!items.length) {
    return (
      <div className="rounded-xl border border-[#e2e8f0] bg-white px-4 py-10 text-center text-sm text-[#64748b]">
        No scheduled maintenance windows.
      </div>
    );
  }
  return (
    <div className="divide-y divide-[#f1f5f9] rounded-xl border border-[#e2e8f0] bg-white">
      {items.map((item) => (
        <div
          key={item.maintenance_id}
          className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex gap-3">
            <MaintenanceCalendarIcon />
            <div>
              <p className="text-sm font-semibold text-[#0f172a]">{item.title}</p>
              <p className="mt-0.5 text-xs text-[#64748b]">
                {item.schedule_label} · {item.scope_label}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <span className="text-xs text-[#64748b]">{item.notified_label}</span>
            <StatusPill label={item.status_label} tone={item.status_tone} />
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusPageView({
  components,
  updates,
}: {
  components: { name: string; status_label: string; status_tone: string }[];
  updates: {
    reference: string;
    title: string;
    status_label: string;
    status_tone: string;
    updated_label: string;
  }[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#0f172a]">Components</h3>
        <ul className="mt-3 space-y-2">
          {components.map((c) => (
            <li key={c.name} className="flex items-center justify-between text-sm">
              <span className="text-[#334155]">{c.name}</span>
              <StatusPill label={c.status_label} tone={c.status_tone} />
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
        <h3 className="text-sm font-semibold text-[#0f172a]">Active incidents</h3>
        <ul className="mt-3 space-y-3">
          {updates.map((u) => (
            <li key={u.reference} className="border-b border-[#f8fafc] pb-2 last:border-0">
              <p className="text-sm font-medium text-[#0f172a]">
                {u.reference} · {u.title}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-[#64748b]">
                <StatusPill label={u.status_label} tone={u.status_tone} />
                Updated {u.updated_label}
              </p>
            </li>
          ))}
          {!updates.length ? (
            <li className="text-sm text-[#64748b]">All systems operational.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}