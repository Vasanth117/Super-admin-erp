import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type LifecycleColumnKey = "trial" | "active" | "grace_period" | "suspended" | "archived";

export type LifecycleRuleRow = {
  key: string;
  label: string;
  description: string;
  icon_key: string;
};

export type LifecycleTransitionRow = {
  id: string;
  tenant_id: string;
  college_name: string;
  title: string;
  detail: string;
  occurred_at: string;
  occurred_at_display: string;
  tone: string;
};

export type LifecycleBoardCard = {
  tenant_id: string;
  college_name: string;
  college_code: string;
  avatar_initials: string;
  column_key: LifecycleColumnKey;
  plan_code: string | null;
  plan_label: string;
  plan_tone: string;
  primary_line: string;
  secondary_line: string | null;
  progress_percent: number | null;
  countdown_label: string | null;
  status_badge_label: string;
  status_badge_tone: string;
  owner_user_id: string | null;
  owner_name: string | null;
  owner_initials: string | null;
  primary_action: "extend_trial" | "reactivate" | "view_tenant" | "none";
  trial_ends_at_iso: string | null;
  trial_ends_at_display: string | null;
  trial_can_extend: boolean;
  reactivate_summary: string | null;
};

export type LifecycleBoardColumn = {
  key: LifecycleColumnKey;
  label: string;
  dot_tone: string;
  cards: LifecycleBoardCard[];
  total_count: number;
  preview_limit: number;
};

export type LifecycleColumnPage = {
  column_key: LifecycleColumnKey;
  label: string;
  dot_tone: string;
  total: number;
  limit: number;
  offset: number;
  cards: LifecycleBoardCard[];
};

export type LifecyclePageControls = {
  trial_extension_max_days: number;
  trial_extension_day_options: number[];
  column_preview_limit: number;
};

export type LifecyclePage = {
  generated_at: string;
  kpis: PlatformKpiCardModel[];
  columns: LifecycleBoardColumn[];
  rules: LifecycleRuleRow[];
  recent_transitions: LifecycleTransitionRow[];
  controls: LifecyclePageControls;
};