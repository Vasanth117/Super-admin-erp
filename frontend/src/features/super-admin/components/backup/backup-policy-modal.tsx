"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { fetchBackupPolicy, patchBackupPolicy } from "@/features/super-admin/api/backup-page";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { backupPolicyKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";

export function BackupPolicyModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: backupPolicyKey(),
    queryFn: fetchBackupPolicy,
  });
  const [rpo, setRpo] = useState(15);
  const [schedule, setSchedule] = useState("Daily 02:00 IST");

  useEffect(() => {
    if (data) {
      setRpo(data.rpo_minutes);
      setSchedule(data.full_backup_cron_label);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: patchBackupPolicy,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: backupPolicyKey() });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "backup-page"] });
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0f172a]">Backup policy</h2>
          <button type="button" className="text-[#94a3b8] hover:text-[#64748b]" onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-[#64748b]">Recovery point objective and full backup schedule.</p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate({ rpo_minutes: rpo, full_backup_cron_label: schedule });
          }}
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">RPO (minutes)</label>
            <input
              type="number"
              min={5}
              max={1440}
              className={helpdeskFieldClass}
              value={rpo}
              onChange={(e) => setRpo(Number(e.target.value))}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Full backup schedule</label>
            <input
              className={helpdeskFieldClass}
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              required
            />
          </div>
          {data && data.last_restore_test_label !== "—" ? (
            <p className="text-xs text-[#64748b]">Last restore test: {data.last_restore_test_label}</p>
          ) : null}
          <div className="flex justify-end gap-3 border-t border-[#f1f5f9] pt-4">
            <Button type="button" variant="outline" className={helpdeskOutlineButtonClass} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className={helpdeskPrimaryButtonClass} disabled={mutation.isPending}>
              Save policy
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}