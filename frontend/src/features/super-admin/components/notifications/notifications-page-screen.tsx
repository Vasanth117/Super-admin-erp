"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { Calendar, Megaphone, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import {
  fetchNotificationsPage,
  patchNotificationTemplate,
  publishNotificationAnnouncement,
} from "@/features/super-admin/api/notifications-page";
import { KpiTabsFiltersTableSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import {
  PlatformKpiCard,
  type PlatformKpiCardModel,
} from "@/features/super-admin/components/shared/platform-kpi-card";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { notificationsPageKey } from "@/features/super-admin/query-keys";
import type { NotificationKpiCard } from "@/features/super-admin/types/platform-notifications-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROW_ICONS: Record<string, LucideIcon> = {
  calendar: Calendar,
  sparkles: Sparkles,
  megaphone: Megaphone,
};

function toKpi(kpi: NotificationKpiCard): PlatformKpiCardModel {
  return {
    key: kpi.key,
    label: kpi.label,
    display_value: kpi.value,
    icon_key: kpi.icon_key,
  };
}

export function NotificationsPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "announcements";
  const queryClient = useQueryClient();

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      router.replace("/notifications/new");
    }
  }, [searchParams, router]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: notificationsPageKey(tab),
    queryFn: () => fetchNotificationsPage(tab),
    meta: { suppressErrorModal: true },
  });

  const publishMutation = useMutation({
    mutationFn: publishNotificationAnnouncement,
    onSuccess: async (page) => {
      await queryClient.setQueryData(notificationsPageKey(tab), page);
    },
  });

  const templateMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => patchNotificationTemplate(id, active),
    onSuccess: async (page) => {
      await queryClient.setQueryData(notificationsPageKey("templates"), page);
    },
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    params.delete("create");
    router.push(`/notifications?${params.toString()}`);
  }

  if (isLoading && !data) {
    return (
      <KpiTabsFiltersTableSkeleton
        ariaLabel="Loading notifications"
        kpis={4}
        kpiGridClassName="sm:grid-cols-2 xl:grid-cols-4"
        tabs={3}
        filters={0}
        tableRows={7}
      />
    );
  }

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Notifications & announcements</p>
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

  return (
    <div className="min-w-0 w-full max-w-none space-y-6">
      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Notifications & announcements"}
        subtitle={data?.page_subtitle}
        actions={
          data?.can_manage ? (
            <Link href="/notifications/new" className={cn(helpdeskPrimaryButtonClass, "inline-flex h-10 items-center px-4")}>
              New announcement
            </Link>
          ) : null
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.kpi_cards ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={toKpi(kpi)} />
        ))}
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
            </button>
          );
        })}
      </div>

      {activeTab === "announcements" ? (
        <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
              <tr>
                {(data?.announcement_table_headers ?? []).map((header) => (
                  <th key={header} className="px-4 py-3">
                    {header}
                  </th>
                ))}
                {data?.can_manage ? <th className="px-4 py-3 text-right">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {(data?.announcement_rows ?? []).map((row) => {
                const Icon = ROW_ICONS[row.icon_key] ?? Megaphone;
                return (
                  <tr key={row.record_id} className="border-b border-[#f8fafc] hover:bg-[#fafbfc]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                          <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                        </span>
                        <div>
                          <p className="font-medium text-[#0f172a]">{row.title}</p>
                          <p className="text-xs text-[#94a3b8]">{row.announcement_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#64748b]">{row.audience_line}</td>
                    <td className="px-4 py-3.5">
                      <StatusPill label={row.kind_label} tone={row.kind_tone} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill label={row.status_label} tone={row.status_tone} />
                    </td>
                    <td className="px-4 py-3.5 text-[#64748b]">{row.updated_label}</td>
                    {data?.can_manage ? (
                      <td className="px-4 py-3.5 text-right">
                        {row.can_publish ? (
                          <button
                            type="button"
                            className="text-xs font-medium text-[#2563eb] hover:underline disabled:opacity-50"
                            disabled={publishMutation.isPending}
                            onClick={() => publishMutation.mutate(row.record_id)}
                          >
                            Publish
                          </button>
                        ) : (
                          <span className="text-xs text-[#94a3b8]">—</span>
                        )}
                      </td>
                    ) : null}
                  </tr>
                );
              })}
              {!data?.announcement_rows.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748b]">
                    No announcements yet.{" "}
                    {data?.can_manage ? (
                      <Link href="/notifications/new" className="font-medium text-[#2563eb] hover:underline">
                        Create one
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
              <tr>
                {(data?.template_table_headers ?? []).map((header) => (
                  <th key={header} className="px-4 py-3">
                    {header}
                  </th>
                ))}
                <th className="px-4 py-3">Preview</th>
                {data?.can_manage ? <th className="px-4 py-3 text-right">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {(data?.template_rows ?? []).map((row) => (
                <tr key={row.template_id} className="border-b border-[#f8fafc] hover:bg-[#fafbfc]">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#0f172a]">{row.name}</p>
                    <p className="font-mono text-xs text-[#94a3b8]">{row.template_key}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.module_label}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={row.channel_label} tone={row.channel_tone} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={row.status_label} tone={row.status_tone} />
                  </td>
                  <td className="max-w-xs px-4 py-3.5 text-xs text-[#64748b]">{row.body_preview}</td>
                  {data?.can_manage ? (
                    <td className="px-4 py-3.5 text-right">
                      {row.can_toggle ? (
                        <button
                          type="button"
                          className="text-xs font-medium text-[#2563eb] hover:underline disabled:opacity-50"
                          disabled={templateMutation.isPending}
                          onClick={() =>
                            templateMutation.mutate({ id: row.template_id, active: !row.is_active })
                          }
                        >
                          {row.is_active ? "Disable" : "Enable"}
                        </button>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}