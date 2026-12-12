export type BackupKpiCard = {
  key: string;
  label: string;
  value: string;
  trend_label: string | null;
  trend_tone: string;
  icon_key: string;
};

export type BackupJobRow = {
  backup_id: string;
  backup_key: string;
  scope_label: string;
  type_label: string;
  size_label: string;
  started_label: string;
  duration_label: string;
  status_label: string;
  status_tone: string;
  can_restore: boolean;
  tenant_id: string | null;
  tenant_name: string | null;
};

export type BackupPage = {
  page_title: string;
  can_manage: boolean;
  kpis: BackupKpiCard[];
  rows: BackupJobRow[];
};

export type BackupPolicyPage = {
  rpo_minutes: number;
  full_backup_cron_label: string;
  last_restore_test_label: string;
  last_restore_test_tone: string;
};

export type BackupPolicyUpdateBody = {
  rpo_minutes: number;
  full_backup_cron_label: string;
};

export type BackupRestoreForm = {
  backup_id: string;
  backup_key: string;
  tenant_id: string;
  tenant_name: string;
  started_label: string;
  confirm_placeholder: string;
  approvers: { user_id: string; label: string }[];
  estimated_minutes: number;
};

export type BackupRestoreBody = {
  scope: "entire_tenant" | "modules_only";
  approver_id: string;
  confirm_code: string;
};