"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { endSupportAccessSession, fetchSupportAccessSessionPage } from "@/features/super-admin/api/support-access-page";
import { CommanderAvatar, StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { DetailConversationPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { supportAccessSessionKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACTION_PILL: Record<string, string> = {
  info: "bg-[#eff6ff] text-[#2563eb]",
  muted: "bg-[#f1f5f9] text-[#64748b]",
  warning: "bg-[#f5f3ff] text-[#7c3aed]",
};

export function SupportAccessSessionScreen({ sessionId }: { sessionId: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: supportAccessSessionKey(sessionId),
    queryFn: () => fetchSupportAccessSessionPage(sessionId),
    meta: { suppressErrorModal: true },
  });

  const endMutation = useMutation({
    mutationFn: () => endSupportAccessSession(sessionId),
    onSuccess: async (next) => {
      queryClient.setQueryData(supportAccessSessionKey(sessionId), next);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "support-access-page"] });
    },
  });

  if (isLoading && !data) return <DetailConversationPageSkeleton />;

  if (isError || !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Support session</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Session not found."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <Link
        href="/support-access?tab=active"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748b] hover:text-[#334155]"
      >
        <ArrowLeft className="size-4" />
        Support access
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a]">{data.display_title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusPill label={data.status_label} tone={data.status_tone} />
            <StatusPill label={data.access_label} tone={data.access_tone} />
          </div>
        </div>
        {data.can_end_session ? (
          <Button
            type="button"
            variant="outline"
            className="h-10 border-[#fecaca] bg-white px-4 text-sm font-medium text-[#dc2626] hover:bg-[#fef2f2]"
            disabled={endMutation.isPending}
            onClick={() => endMutation.mutate()}
          >
            End session now
          </Button>
        ) : null}
      </div>

      {data.expiry_warning ? (
        <div className="flex gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4">
          <AlertTriangle className="size-5 shrink-0 text-[#d97706]" />
          <div className="text-sm">
            <p className="font-semibold text-[#b45309]">{data.expiry_warning}</p>
            {data.expiry_detail ? <p className="mt-1 text-[#334155]">{data.expiry_detail}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 lg:col-span-1">
          <h2 className="text-sm font-semibold text-[#0f172a]">Session</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#94a3b8]">Engineer</dt>
              <dd className="mt-1">
                <CommanderAvatar initials={data.engineer_initials} tone={data.engineer_tone} name={data.engineer_name} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94a3b8]">Scope</dt>
              <dd className="mt-1 font-medium text-[#0f172a]">{data.scope_label}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#94a3b8]">Access</dt>
              <dd className="mt-1">
                <StatusPill label={data.access_label} tone={data.access_tone} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#94a3b8]">Ticket</dt>
              <dd className="mt-1 font-medium text-[#0f172a]">{data.ticket_label}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#94a3b8]">Started</dt>
              <dd className="mt-1 font-medium text-[#0f172a]">{data.started_label}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-[#0f172a]">Recorded actions</h2>
          <p className="text-xs text-[#94a3b8]">Live audit of this session</p>
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-b border-[#f1f5f9] text-xs font-medium text-[#94a3b8]">
              <tr>
                <th className="pb-2 pr-4">Time</th>
                <th className="pb-2 pr-4">Action</th>
                <th className="pb-2">Resource</th>
              </tr>
            </thead>
            <tbody>
              {data.activities.map((a, i) => (
                <tr key={`${a.time_label}-${i}`} className="border-b border-[#f8fafc]">
                  <td className="py-3 pr-4 text-[#94a3b8]">{a.time_label}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                        ACTION_PILL[a.action_tone] ?? ACTION_PILL.info,
                      )}
                    >
                      {a.action_label}
                    </span>
                  </td>
                  <td className="py-3 text-[#334155]">{a.resource_label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}