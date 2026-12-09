import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type CrmBoardColumnKey = "new" | "qualified" | "demo_scheduled" | "proposal_sent" | "negotiation";

export type CrmFilterOption = { value: string; label: string };

export type CrmPageFilters = {
  owners: CrmFilterOption[];
  sources: CrmFilterOption[];
  regions: CrmFilterOption[];
  institution_types: CrmFilterOption[];
  plan_options: CrmFilterOption[];
};

export type CrmLeadBoardCard = {
  lead_id: string;
  college_name: string;
  subtitle: string;
  value_display: string;
  owner_user_id: string | null;
  owner_name: string | null;
  owner_initials: string | null;
  stage_badge_label: string;
  stage_badge_tone: string;
  priority_tone: string | null;
  column_key: CrmBoardColumnKey;
  updated_at: string;
  updated_relative: string;
};

export type CrmBoardColumn = {
  key: CrmBoardColumnKey;
  label: string;
  dot_tone: string;
  total_count: number;
  preview_limit: number;
  cards: CrmLeadBoardCard[];
};

export type CrmLeadTableRow = {
  lead_id: string;
  college_name: string;
  location_display: string;
  avatar_initials: string;
  stage_key: string;
  stage_label: string;
  stage_tone: string;
  value_display: string;
  owner_user_id: string | null;
  owner_name: string | null;
  owner_initials: string | null;
  source_label: string;
  next_step_label: string;
  updated_relative: string;
};

export type CrmPage = {
  generated_at: string;
  kpis: PlatformKpiCardModel[];
  filters: CrmPageFilters;
  columns: CrmBoardColumn[];
  table_rows: CrmLeadTableRow[];
  table_total: number;
  controls: { column_preview_limit: number; new_leads_this_month: number };
};

export type CrmColumnPage = {
  column_key: CrmBoardColumnKey;
  label: string;
  dot_tone: string;
  total: number;
  limit: number;
  offset: number;
  cards: CrmLeadBoardCard[];
};

export type CrmLeadDetailPage = {
  lead_id: string;
  college_name: string;
  avatar_initials: string;
  stage_label: string;
  stage_tone: string;
  plan_label: string | null;
  plan_tone: string | null;
  location_display: string;
  scale_display: string;
  owner_name: string | null;
  expected_close_display: string | null;
  metrics: { label: string; value: string }[];
  deal_steps: { key: string; label: string; sequence: number; state: "complete" | "current" | "upcoming" }[];
  contacts: { contact_id: string; name: string; role_label: string; badge_label: string | null; avatar_initials: string }[];
  tasks: { task_id: string; title: string; due_display: string; assignee_name: string | null; completed: boolean }[];
  activities: {
    id: string;
    title: string;
    detail: string;
    occurred_at_display: string;
    tone: string;
    tag_label: string | null;
  }[];
  converted_tenant_id: string | null;
};

export type CrmPageFiltersQuery = {
  search?: string;
  owner_id?: string;
  source?: string;
  region?: string;
  limit?: number;
  offset?: number;
};