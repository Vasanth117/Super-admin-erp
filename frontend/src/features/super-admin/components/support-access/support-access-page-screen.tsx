"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Info } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  decideSupportAccessRequest,
  fetchSupportAccessPage,
  startSupportAccessRequest,
} from "@/features/super-admin/api/support-access-page";
import { CollegeCell } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { CommanderAvatar, StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { KpiTabsFiltersTableSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import {
  PageHeaderStatusPill,
  PlatformPageHeader,
} from "@/features/super-admin/components/shared/platform-page-header";
import { helpdeskOutlineButtonClass, helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { supportAccessPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SupportAccessPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "pending";
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const tenantId = searchParams.get("tenant_id");
    if (tenantId) {
      router.replace(`/support-access/request?tenant_id=${encodeURIComponent(tenantId)}`);
    }
  }, [searchParams, router]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: supportAccessPageKey(tab),
    queryFn: () => fetchSupportAccessPage(tab),
    meta: { suppressErrorModal: true },
    enabled: !searchParams.get("tenant_id"),
  });

  const decideMutation = useMutation({
    mutationFn: ({ requestId, decision }: { requestId: string; decision: "approved" | "rejected" }) =>
      decideSupportAccessRequest(requestId, { decision }),
    onSuccess: async (page) => {
      setActionError(null);
      await queryClient.setQueryData(supportAccessPageKey(tab), page);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "support-access-page"] });
    },
    onError: (err: Error) => setActionError(err.message),
  });

  const startMutation = useMutation({
    mutationFn: (requestId: string) => startSupportAccessRequest(requestId),
    onSuccess: (sessionPage) => {
      setActionError(null);
      router.push(`/support-access/sessions/${sessionPage.session_id}`);
    },
    onError: (err: Error) => setActionError(err.message),
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tenant_id");
    params.set("tab", next);
    router.push(`/support-access?${params.toString()}`);
  }

  const supportAccessListSkeleton = (
    <KpiTabsFiltersTableSkeleton
      ariaLabel="Loading support access"
      kpis={0}
      headerBadge
      tabs={3}
      filters={0}
      tableRows={7}
    />
  );

  if (searchParams.get("tenant_id")) {
    return supportAccessListSkeleton;
  }

  if (isLoading && !data) return supportAccessListSkeleton;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Controlled support access</p>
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
  const pending = data?.pending_count ?? 0;
  const busy = decideMutation.isPending || startMutation.isPending;

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Controlled support access"}
        subtitle={data?.page_subtitle}
        badge={
          pending > 0 ? (
            <PageHeaderStatusPill dotClassName="bg-[#3b82f6]">{pending} pending</PageHeaderStatusPill>
          ) : null
        }
        actions={
          data?.can_request ? (
            <Link
              href="/support-access/request"
              className={`inline-flex items-center justify-center rounded-md ${helpdeskPrimaryButtonClass}`}
            >
              Request access
            </Link>
          ) : null
        }
      />

      {actionError ? (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">{actionError}</div>
      ) : null}

      <div className="flex gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
        <Info className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-[#1d4ed8]">How support access works</p>
          <p className="mt-1 text-[#334155]">
            Read-only by default · write access needs a second approver and the college admin&apos;s consent · maximum 8
            hours · visible banner inside the tenant · every action logged.
          </p>
          {data?.can_approve ? (
            <p className="mt-2 text-xs font-medium text-[#1d4ed8]">
              You can approve or deny pending requests. Requesters start approved sessions from this tab.
            </p>
          ) : null}
        </div>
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
              <span className={active ? "font-semibold text-[#2563eb]" : "text-[#94a3b8]"}>({item.count})</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              <th className="px-4 py-3">Request</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Requested by</th>
              <th className="px-4 py-3">College</th>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Access</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data?.rows ?? []).map((row) => (
              <tr
                key={row.row_id}
                className={cn(
                  "border-b border-[#f8fafc]",
                  row.href && "cursor-pointer hover:bg-[#fafbfc]",
                )}
                onClick={() => {
                  if (row.href) router.push(row.href);
                }}
              >
                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-md bg-[#f1f5f9] px-2 py-1 font-mono text-xs font-medium text-[#475569]">
                    {row.request_number}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.status_label} tone={row.status_tone} />
                </td>
                <td className="px-4 py-3.5">
                  <CommanderAvatar
                    initials={row.requester_initials}
                    tone={row.requester_tone}
                    name={row.requester_name}
                  />
                  <p className="mt-0.5 pl-10 text-xs text-[#94a3b8]">{row.requester_role}</p>
                </td>
                <td className="px-4 py-3.5">
                  <CollegeCell tenantId={row.tenant_id} name={row.college_name} initials={row.college_initials} />
                </td>
                <td className="px-4 py-3.5 font-medium text-[#334155]">{row.ticket_label}</td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.access_label} tone={row.access_tone} />
                </td>
                <td className="px-4 py-3.5 text-[#64748b]">{row.duration_label}</td>
                <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-wrap justify-end gap-2">
                    {row.can_start_session ? (
                      <Button
                        type="button"
                        className={cn("h-8 px-3 text-xs", helpdeskPrimaryButtonClass)}
                        disabled={busy}
                        onClick={() => startMutation.mutate(row.request_id)}
                      >
                        Start session
                      </Button>
                    ) : null}
                    {row.can_approve ? (
                      <Button
                        type="button"
                        className={cn("h-8 px-3 text-xs", helpdeskPrimaryButtonClass)}
                        disabled={busy}
                        onClick={() => decideMutation.mutate({ requestId: row.request_id, decision: "approved" })}
                      >
                        Approve
                      </Button>
                    ) : null}
                    {row.can_deny ? (
                      <Button
                        type="button"
                        variant="outline"
                        className={cn("h-8 px-3 text-xs", helpdeskOutlineButtonClass)}
                        disabled={busy}
                        onClick={() => decideMutation.mutate({ requestId: row.request_id, decision: "rejected" })}
                      >
                        Deny
                      </Button>
                    ) : null}
                    {row.href ? (
                      <Link href={row.href} className={cn("inline-flex h-8 items-center px-3 text-xs", helpdeskOutlineButtonClass)}>
                        Open
                      </Link>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {!data?.rows.length ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-[#64748b]">
                  No requests in this tab.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}