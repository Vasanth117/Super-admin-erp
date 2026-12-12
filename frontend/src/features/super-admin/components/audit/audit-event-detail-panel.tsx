"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { fetchAuditEventDetail } from "@/features/super-admin/api/audit-page";
import { AuditEventDetailSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { auditEventDetailKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";

export function AuditEventDetailPanel({
  eventId,
  onClose,
}: {
  eventId: string | null;
  onClose: () => void;
}) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: auditEventDetailKey(eventId),
    queryFn: () => fetchAuditEventDetail(eventId!),
    enabled: Boolean(eventId),
    meta: { suppressErrorModal: true },
  });

  if (!eventId) {
    return (
      <aside className="flex h-full min-h-[480px] flex-col rounded-xl border border-[#e2e8f0] bg-white p-5">
        <p className="text-sm text-[#64748b]">Select an event to inspect metadata.</p>
      </aside>
    );
  }

  return (
    <aside className="flex h-full min-h-[480px] flex-col rounded-xl border border-[#e2e8f0] bg-white">
      <div className="flex items-start justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#0f172a]">Event detail</h2>
          <p className="mt-0.5 truncate font-mono text-xs text-[#64748b]">{eventId}</p>
          <p className="mt-1 truncate text-xs font-medium text-[#334155]">{data?.action_label ?? "…"}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" onClick={onClose} aria-label="Close">
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isLoading && !data ? <AuditEventDetailSkeleton /> : null}
        {isError && !data ? (
          <div className="space-y-2 text-center text-sm text-[#64748b]">
            {error instanceof Error ? error.message : "Could not load event."}
            <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : null}
        {data ? (
          <dl className="space-y-4 text-sm">
            {data.fields.map((field) => (
              <div key={field.key}>
                <dt className="text-xs text-[#94a3b8]">{field.label}</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{field.value}</dd>
              </div>
            ))}
            <div>
              <p className="text-xs font-medium text-[#94a3b8]">Metadata</p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0f172a] p-3 font-mono text-[11px] leading-relaxed text-[#e2e8f0]">
                {data.metadata_json}
              </pre>
            </div>
          </dl>
        ) : null}
      </div>
    </aside>
  );
}