import type { TenantDetailActiveUsers } from "@/features/super-admin/types/tenant-detail-page";

export type TenantUsageMilestone = {
  key: string;
  label: string;
  display_value: string;
  subtitle?: string | null;
};

export type TenantUsageMeter = {
  key: string;
  label: string;
  detail: string;
  percent: number;
  tone: "normal" | "warning";
};

export type TenantUsageModuleRow = {
  module_key: string;
  label: string;
  usage_display: string;
  limit_display: string;
  percent: number | null;
};

export type TenantUsageRecordedMetric = {
  metric_key: string;
  label: string;
  value_display: string;
  period_display: string;
};

export type TenantUsageTimelineRow = {
  id: string;
  category: string;
  headline: string;
  detail: string | null;
  occurred_at: string;
  occurred_at_display: string;
  tone: string;
};

export type TenantUsagePage = {
  generated_at: string;
  milestones: TenantUsageMilestone[];
  meters: TenantUsageMeter[];
  active_users: TenantDetailActiveUsers;
  module_usage: TenantUsageModuleRow[];
  recorded_metrics: TenantUsageRecordedMetric[];
  timeline: TenantUsageTimelineRow[];
};