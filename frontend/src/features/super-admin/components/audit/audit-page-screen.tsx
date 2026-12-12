"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { fetchAuditPage } from "@/features/super-admin/api/audit-page";
import { AuditEventDetailPanel } from "@/features/super-admin/components/audit/audit-event-detail-panel";
import { CommanderAvatar } from "@/features/super-admin/components/incidents/incidents-shared";
import { AuditPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskFieldClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { auditPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 25;

type Props = {
  /** When set, list is scoped to this actor and lives under /audit/actors/[id]. */
  actorId?: string;
};

export function AuditPageScreen({ actorId: lockedActorId }: Props = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get("q") ?? "");
  const selectedEventId = searchParams.get("event");

  const basePath = lockedActorId ? `/audit/actors/${lockedActorId}` : "/audit";

  const filters = useMemo(
    () => ({
      q: searchParams.get("q") ?? "",
      date_range: searchParams.get("date_range") ?? (lockedActorId ? "last_30_days" : "last_30_days"),
      actor_id: lockedActorId ?? null,
      action: searchParams.get("action"),
      college_id: searchParams.get("college_id"),
      offset: Number(searchParams.get("offset") ?? "0"),
    }),
    [searchParams, lockedActorId],
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: auditPageKey({ ...filters, mode: lockedActorId ? "actor" : "all" }),
    queryFn: () =>
      fetchAuditPage({
        q: filters.q || undefined,
        date_range: filters.date_range,
        actor_id: lockedActorId ?? undefined,
        action: filters.action ?? undefined,
        college_id: filters.college_id ?? undefined,
        offset: filters.offset,
        limit: PAGE_SIZE,
      }),
    meta: { suppressErrorModal: true },
  });

  useEffect(() => {
    setSearchDraft(filters.q);
  }, [filters.q]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchDraft.trim();
      if (next === filters.q) return;
      pushFilters({ q: next || undefined, offset: undefined, event: undefined });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchDraft, filters.q]);

  function pushFilters(patch: Record<string, string | number | null | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === null || value === "") params.delete(key);
      else params.set(key, String(value));
    }
    router.push(`${basePath}?${params.toString()}`);
  }

  if (isLoading && !data) return <AuditPageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Audit logs</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const total = data?.total_events ?? 0;
  const offset = data?.offset ?? 0;
  const showingFrom = total === 0 ? 0 : offset + 1;
  const showingTo = Math.min(offset + (data?.rows.length ?? 0), total);
  const detailOpen = Boolean(selectedEventId);

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      {lockedActorId ? (
        <Link
          href="/audit"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748b] hover:text-[#334155]"
        >
          <ArrowLeft className="size-4" />
          All audit logs
        </Link>
      ) : null}

      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Audit logs"}
        subtitle={data?.page_subtitle}
      />

      <div
        className={cn(
          "grid gap-2",
          lockedActorId
            ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]",
        )}
      >
        <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
          <input
            className={cn(helpdeskFieldClass, "w-full pl-9")}
            placeholder="Search actor, action, resource..."
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </div>
        <FilterSelect
          label="Date range"
          icon={<Calendar className="size-4 text-[#64748b]" />}
          value={filters.date_range}
          options={data?.filters.date_ranges ?? []}
          onChange={(value) => pushFilters({ date_range: value, offset: undefined, event: undefined })}
        />
        <FilterSelect
          label="Action"
          value={filters.action ?? ""}
          options={[{ value: "", label: "All actions" }, ...(data?.filters.actions ?? [])]}
          onChange={(value) => pushFilters({ action: value || undefined, offset: undefined, event: undefined })}
        />
        <FilterSelect
          label="College"
          value={filters.college_id ?? ""}
          options={[{ value: "", label: "All colleges" }, ...(data?.filters.colleges ?? [])]}
          onChange={(value) => pushFilters({ college_id: value || undefined, offset: undefined, event: undefined })}
        />
      </div>

      <div
        className={cn(
          "grid gap-4",
          detailOpen ? "lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]" : "grid-cols-1",
        )}
      >
        <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Resource</th>
                </tr>
              </thead>
              <tbody>
                {(data?.rows ?? []).map((row) => {
                  const selected = row.event_id === selectedEventId;
                  return (
                    <tr
                      key={row.event_id}
                      className={cn(
                        "border-b border-[#f8fafc] transition-colors",
                        selected ? "bg-[#eff6ff]" : "hover:bg-[#fafbfc]",
                      )}
                    >
                      <td
                        className="cursor-pointer whitespace-nowrap px-4 py-3.5 text-[#64748b]"
                        onClick={() => pushFilters({ event: row.event_id })}
                      >
                        {row.time_label}
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        {row.actor_id && !lockedActorId ? (
                          <Link
                            href={`/audit/actors/${row.actor_id}`}
                            className="group block rounded-md px-1 py-0.5 hover:bg-[#f1f5f9]"
                          >
                            <CommanderAvatar
                              initials={row.actor_initials}
                              tone={row.actor_tone}
                              name={row.actor_name}
                            />
                            <p className="mt-0.5 pl-10 text-xs text-[#94a3b8]">{row.actor_role}</p>
                          </Link>
                        ) : (
                          <>
                            <CommanderAvatar
                              initials={row.actor_initials}
                              tone={row.actor_tone}
                              name={row.actor_name}
                            />
                            <p className="mt-0.5 pl-10 text-xs text-[#94a3b8]">{row.actor_role}</p>
                          </>
                        )}
                      </td>
                      <td
                        className="cursor-pointer px-4 py-3.5 font-medium text-[#334155]"
                        onClick={() => pushFilters({ event: row.event_id })}
                      >
                        {row.action_label}
                      </td>
                      <td
                        className="cursor-pointer px-4 py-3.5 text-[#334155]"
                        onClick={() => pushFilters({ event: row.event_id })}
                      >
                        {row.resource_label}
                      </td>
                    </tr>
                  );
                })}
                {!data?.rows.length ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-[#64748b]">
                      No events match these filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] px-4 py-3 text-xs text-[#64748b]">
            <p>
              Showing {showingFrom.toLocaleString()}–{showingTo.toLocaleString()} of {total.toLocaleString()} events
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={offset <= 0}
                onClick={() => pushFilters({ offset: Math.max(0, offset - PAGE_SIZE), event: undefined })}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={offset + PAGE_SIZE >= total}
                onClick={() => pushFilters({ offset: offset + PAGE_SIZE, event: undefined })}
              >
                Next
              </Button>
            </div>
          </div>
        </div>

        {detailOpen ? (
          <AuditEventDetailPanel eventId={selectedEventId!} onClose={() => pushFilters({ event: undefined })} />
        ) : null}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  icon?: ReactNode;
}) {
  return (
    <label className="relative block min-w-0 w-full">
      <span className="sr-only">{label}</span>
      {icon ? <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2">{icon}</span> : null}
      <select
        className={cn(
          "h-10 w-full min-w-0 appearance-none truncate rounded-lg border border-[#e2e8f0] bg-white pr-8 text-sm font-medium text-[#334155] shadow-sm focus:border-[#93c5fd] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]",
          icon ? "pl-9" : "pl-3",
        )}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value || "all"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
    </label>
  );
}