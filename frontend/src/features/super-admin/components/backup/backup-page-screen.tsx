"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";

import { fetchBackupPage, postBackupRunNow } from "@/features/super-admin/api/backup-page";
import { BackupPolicyModal } from "@/features/super-admin/components/backup/backup-policy-modal";
import { BackupRestoreModal } from "@/features/super-admin/components/backup/backup-restore-modal";
import { StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { KpiTabsFiltersTableSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import {
  PlatformKpiCard,
  type PlatformKpiCardModel,
} from "@/features/super-admin/components/shared/platform-kpi-card";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import {
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { backupPageKey } from "@/features/super-admin/query-keys";
import type { BackupJobRow, BackupKpiCard } from "@/features/super-admin/types/platform-backup-page";
import { Button } from "@/components/ui/button";

function toPlatformKpi(kpi: BackupKpiCard): PlatformKpiCardModel {
  const tone =
    kpi.trend_tone === "success"
      ? "positive"
      : kpi.trend_tone === "danger"
        ? "negative"
        : kpi.trend_tone === "info"
          ? "muted"
          : "muted";
  return {
    key: kpi.key,
    label: kpi.label,
    display_value: kpi.value,
    icon_key: kpi.icon_key,
    trend_label: kpi.trend_label,
    trend_direction: "up",
    trend_tone: tone,
  };
}

function RowActions({
  row,
  onRestore,
}: {
  row: BackupJobRow;
  onRestore: (row: BackupJobRow) => void;
}) {
  const [open, setOpen] = useState(false);
  if (!row.can_restore) {
    return (
      <button type="button" className="rounded-md p-1 text-[#cbd5e1]" disabled aria-hidden>
        <MoreHorizontal className="size-4" />
      </button>
    );
  }
  return (
    <div className="relative">
      <button
        type="button"
        className="rounded-md p-1 text-[#64748b] hover:bg-[#f1f5f9]"
        onClick={() => setOpen((v) => !v)}
        aria-label="Actions"
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open ? (
        <>
          <button type="button" className="fixed inset-0 z-10" aria-label="Close menu" onClick={() => setOpen(false)} />
          <p className="absolute right-0 z-20 mt-1 min-w-[120px] rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-lg">
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-[#334155] hover:bg-[#f8fafc]"
              onClick={() => {
                setOpen(false);
                onRestore(row);
              }}
            >
              Restore…
            </button>
          </p>
        </>
      ) : null}
    </div>
  );
}

export function BackupPageScreen() {
  const queryClient = useQueryClient();
  const [policyOpen, setPolicyOpen] = useState(false);
  const [restoreRow, setRestoreRow] = useState<BackupJobRow | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: backupPageKey(),
    queryFn: fetchBackupPage,
    meta: { suppressErrorModal: true },
  });

  const runMutation = useMutation({
    mutationFn: postBackupRunNow,
    onSuccess: async (result) => {
      queryClient.setQueryData(backupPageKey(), result.page);
    },
  });

  if (isLoading && !data) {
    return (
      <KpiTabsFiltersTableSkeleton
        ariaLabel="Loading backup and recovery"
        headerActions={2}
        tabs={0}
        filters={0}
        tableRows={8}
      />
    );
  }

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Backup & recovery</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      {policyOpen ? <BackupPolicyModal onClose={() => setPolicyOpen(false)} /> : null}
      {restoreRow ? <BackupRestoreModal row={restoreRow} onClose={() => setRestoreRow(null)} /> : null}

      <PlatformPageHeader
        title={data?.page_title ?? "Backup & recovery"}
        actions={
          data?.can_manage ? (
            <>
              <Button
                type="button"
                variant="outline"
                className={helpdeskOutlineButtonClass}
                onClick={() => setPolicyOpen(true)}
              >
                Backup policy
              </Button>
              <Button
                type="button"
                className={helpdeskPrimaryButtonClass}
                disabled={runMutation.isPending}
                onClick={() => runMutation.mutate()}
              >
                {runMutation.isPending ? "Running…" : "Run backup now"}
              </Button>
            </>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {(data?.kpis ?? []).map((kpi) => (
          <PlatformKpiCard key={kpi.key} kpi={toPlatformKpi(kpi)} />
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              <th className="px-4 py-3">Backup</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Started</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Status</th>
              <th className="w-12 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {(data?.rows ?? []).map((row) => (
              <tr key={row.backup_id} className="border-b border-[#f8fafc] last:border-0 hover:bg-[#fafbfc]">
                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-md bg-[#f1f5f9] px-2 py-1 font-mono text-xs font-medium text-[#475569]">
                    {row.backup_key}
                  </span>
                </td>
                <td className="max-w-[200px] truncate px-4 py-3.5 text-[#334155]">{row.scope_label}</td>
                <td className="px-4 py-3.5 text-[#64748b]">{row.type_label}</td>
                <td className="px-4 py-3.5 text-[#334155]">{row.size_label}</td>
                <td className="px-4 py-3.5 text-[#64748b]">{row.started_label}</td>
                <td className="px-4 py-3.5 text-[#64748b]">{row.duration_label}</td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.status_label} tone={row.status_tone} />
                </td>
                <td className="px-2 py-3.5 text-right">
                  <RowActions row={row} onRestore={setRestoreRow} />
                </td>
              </tr>
            ))}
            {!data?.rows.length ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-[#64748b]">
                  No backups yet. Use <span className="font-medium">Run backup now</span> to create the first job.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}