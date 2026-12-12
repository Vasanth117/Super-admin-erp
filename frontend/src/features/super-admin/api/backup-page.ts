import type {
  BackupPage,
  BackupPolicyPage,
  BackupPolicyUpdateBody,
  BackupRestoreBody,
  BackupRestoreForm,
} from "@/features/super-admin/types/platform-backup-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchBackupPage(): Promise<BackupPage> {
  return apiRequest<BackupPage>("/platform/backup/page");
}

export async function fetchBackupPolicy(): Promise<BackupPolicyPage> {
  return apiRequest<BackupPolicyPage>("/platform/backup/policy");
}

export async function patchBackupPolicy(body: BackupPolicyUpdateBody): Promise<BackupPolicyPage> {
  return apiRequest<BackupPolicyPage>("/platform/backup/policy", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function postBackupRunNow(): Promise<{ backup_id: string; page: BackupPage }> {
  return apiRequest<{ backup_id: string; page: BackupPage }>("/platform/backup/run", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function fetchBackupRestoreForm(backupId: string): Promise<BackupRestoreForm> {
  return apiRequest<BackupRestoreForm>(`/platform/backup/${backupId}/restore-form`);
}

export async function postBackupRestore(backupId: string, body: BackupRestoreBody): Promise<BackupPage> {
  return apiRequest<BackupPage>(`/platform/backup/${backupId}/restore`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}