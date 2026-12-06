"use client";

import Link from "next/link";
import { RefreshCw, XCircle } from "lucide-react";

import {
  DashboardPanel,
  formatRelativeTime,
} from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import type { DashboardFailedJobRow } from "@/features/super-admin/types/platform-dashboard-page";

export function DashboardFailedJobsPanel({
  rows = [],
}: {
  rows?: DashboardFailedJobRow[] | null;
}) {
  const items = rows ?? [];
  const failedCount = items.length;

  return (
    <DashboardPanel
      title="Failed provisioning jobs"
      badge={failedCount > 0 ? `● ${failedCount} failed` : undefined}
      badgeTone={failedCount > 0 ? "danger" : "muted"}
      actionHref="/lifecycle"
      actionLabel="View jobs"
    >
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">No failed provisioning jobs.</p>
      ) : (
        <ul className="divide-y divide-[#f8fafc]">
          {items.map((job) => (
            <li key={job.job_id} className="px-5 py-3.5">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 size-4 shrink-0 text-[#ef4444]" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#0f172a]">
                    {job.job_reference || job.job_id}
                    {job.tenant_name ? (
                      <span className="font-normal text-[#64748b]"> · {job.tenant_name}</span>
                    ) : null}
                  </p>
                  {job.last_error ? (
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#64748b]">{job.last_error}</p>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#64748b]">{job.summary}</p>
                  )}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-end gap-2 pl-7">
                {job.can_retry ? (
                  <Link
                    href="/lifecycle"
                    className="inline-flex h-7 items-center rounded-md border border-[#e8ecf2] bg-white px-2.5 text-xs font-medium text-[#334155] hover:bg-[#f8fafc]"
                  >
                    <RefreshCw className="mr-1 size-3" aria-hidden />
                    Retry
                  </Link>
                ) : null}
                <span className="text-xs text-[#94a3b8]">{formatRelativeTime(job.updated_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  );
}