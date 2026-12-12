"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, X } from "lucide-react";
import { useEffect, useState } from "react";

import { fetchBackupRestoreForm, postBackupRestore } from "@/features/super-admin/api/backup-page";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import type { BackupJobRow } from "@/features/super-admin/types/platform-backup-page";
import { backupPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BackupRestoreModal({ row, onClose }: { row: BackupJobRow; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<"entire_tenant" | "modules_only">("entire_tenant");
  const [approverId, setApproverId] = useState("");
  const [confirm, setConfirm] = useState("");

  const { data: form, isError, error } = useQuery({
    queryKey: ["super-admin", "backup-restore-form", row.backup_id],
    queryFn: () => fetchBackupRestoreForm(row.backup_id),
    meta: { suppressErrorModal: true },
  });

  useEffect(() => {
    if (form?.approvers[0]) setApproverId(form.approvers[0].user_id);
  }, [form]);

  const mutation = useMutation({
    mutationFn: () =>
      postBackupRestore(row.backup_id, {
        scope,
        approver_id: approverId,
        confirm_code: confirm,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: backupPageKey() });
      onClose();
    },
  });

  const canRestore =
    Boolean(form) &&
    confirm.trim().toUpperCase() === (form?.confirm_placeholder ?? "").toUpperCase() &&
    Boolean(approverId);

  if (isError) {
    return (
      <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
        <button type="button" className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative rounded-xl bg-white p-6 text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Cannot restore this backup."}
        </div>
      </div>
    );
  }

  const title = form
    ? `Restore ${form.tenant_name} to ${form.started_label}?`
    : "Restore backup";

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
            <AlertTriangle className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#0f172a]">{title}</h2>
              <button type="button" className="text-[#94a3b8] hover:text-[#64748b]" onClick={onClose}>
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
              Data created after this point will be replaced. A safety backup of the current state is taken first.
              The tenant is read-only during restore (about {form?.estimated_minutes ?? 18} minutes).
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <p className="mb-2 text-xs font-medium text-[#64748b]">
              Restore scope <span className="text-[#dc2626]">*</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["entire_tenant", "Entire tenant"],
                  ["modules_only", "Selected modules only"],
                ] as const
              ).map(([value, label]) => {
                const active = scope === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setScope(value)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
                      active
                        ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
                        : "border-[#e2e8f0] bg-white text-[#334155]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-2.5 rounded-full border-2",
                        active ? "border-[#2563eb] bg-[#2563eb]" : "border-[#cbd5e1] bg-white",
                      )}
                    />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Second approver <span className="text-[#dc2626]">*</span>
            </label>
            <select
              className={helpdeskFieldClass}
              value={approverId}
              onChange={(e) => setApproverId(e.target.value)}
            >
              {(form?.approvers ?? []).map((a) => (
                <option key={a.user_id} value={a.user_id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Type {form?.confirm_placeholder ?? "…"} to confirm <span className="text-[#dc2626]">*</span>
            </label>
            <input
              className={helpdeskFieldClass}
              placeholder={form?.confirm_placeholder ?? ""}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-[#f1f5f9] pt-4">
          <Button type="button" variant="outline" className={helpdeskOutlineButtonClass} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className={cn(
              helpdeskPrimaryButtonClass,
              !canRestore && "disabled:pointer-events-none disabled:bg-[#e2e8f0] disabled:text-[#94a3b8]",
            )}
            disabled={!canRestore || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Restore tenant
          </Button>
        </div>
      </div>
    </div>
  );
}