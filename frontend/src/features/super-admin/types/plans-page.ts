import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type PlansPagePlanFeature = { label: string; included: boolean };

export type PlansPagePlanCard = {
  plan_id: string;
  code: string;
  name: string;
  description: string;
  subscriber_count: number;
  subscriber_label: string;
  price_display: string;
  price_suffix: string;
  is_custom_pricing: boolean;
  students_display: string;
  storage_display: string;
  features: PlansPagePlanFeature[];
  modules_included_count: number;
  modules_total_count: number;
  recommended: boolean;
  highlight: boolean;
  edit_href_key: string;
};

export type PlansComparisonCell = {
  kind: "check" | "cross" | "addon" | "text";
  text: string | null;
};

export type PlansComparisonRow = {
  key: string;
  label: string;
  cells: Record<string, PlansComparisonCell>;
};

export type PlansPageControls = {
  card_preview_limit: number;
  plans_total: number;
};

export type PlansPage = {
  generated_at: string;
  billing_mode: "annual" | "monthly";
  plans: PlansPagePlanCard[];
  comparison_columns: string[];
  comparison_rows: PlansComparisonRow[];
  catalog_module_total: number;
  controls: PlansPageControls;
};

export type PlanLimitField = {
  key: string;
  label: string;
  required: boolean;
};

export type PlanModuleEditorRow = {
  code: string;
  name: string;
  description: string;
  status: "included" | "addon" | "excluded";
};

export type PlanEditPage = {
  plan_id: string;
  code: string;
  name: string;
  description: string;
  version: number;
  version_label: string;
  publish_status: "published" | "draft";
  subscriber_count: number;
  subscriber_label: string;
  publish_warning: string;
  next_version: number;
  annual_price_cents: number;
  monthly_price_cents: number;
  trial_days: number;
  visibility: "public" | "internal";
  limits: Record<string, number | string>;
  modules: PlanModuleEditorRow[];
  modules_included_count: number;
  modules_total_count: number;
  trial_day_options: number[];
  limit_fields: PlanLimitField[];
  visibility_options: string[];
};

export type PlanEditDraftUpdate = {
  name?: string;
  description?: string;
  annual_price_cents?: number;
  monthly_price_cents?: number;
  trial_days?: number;
  visibility?: "public" | "internal";
  max_students?: number;
  admin_seats?: number;
  storage_gb?: number;
  api_calls_per_month?: number;
  sms_credits_per_month?: number;
  custom_domains?: number;
  support_sla?: string;
  module_statuses?: Record<string, "included" | "addon" | "excluded">;
};

export type PlanVersionHistoryRow = {
  version: number;
  version_label: string;
  published_at_display: string;
  author_name: string | null;
  author_initials: string | null;
  annual_price_display: string;
  change_summary: string;
  subscriber_count: number;
  status: "current" | "retired";
};

export type PlanVersionsPage = {
  plan_code: string;
  plan_name: string;
  rows: PlanVersionHistoryRow[];
};

export type PlanFormOption = { value: string; label: string };

export type PlansCreateTierDefaults = {
  limits: Record<string, number | string>;
  module_statuses: Record<string, PlanModuleEditorRow["status"]>;
};

export type PlansCreateForm = {
  tier_options: PlanFormOption[];
  billing_interval_options: PlanFormOption[];
  trial_day_options: number[];
  default_currency: string;
  modules: PlanModuleEditorRow[];
  modules_total_count: number;
  tier_defaults: Record<string, PlansCreateTierDefaults>;
  limit_fields: PlanLimitField[];
  visibility_options: string[];
};

export type PlanCatalogCreatePayload = {
  code: string;
  name: string;
  tier: string;
  billing_interval: "monthly" | "yearly";
  price_cents: number;
  currency: string;
  trial_days: number;
  description: string;
  annual_price_cents?: number;
  monthly_price_cents?: number;
  visibility?: "public" | "internal";
  max_students?: number;
  admin_seats?: number;
  storage_gb?: number;
  api_calls_per_month?: number;
  sms_credits_per_month?: number;
  custom_domains?: number;
  support_sla?: string;
  module_statuses?: Record<string, PlanModuleEditorRow["status"]>;
};

export type PlanDeleteResult = {
  code: string;
  mode: "removed" | "retired";
  subscriber_count: number;
  message: string;
};

export type PlanCreated = {
  id: string;
  code: string;
  name: string;
  tier: string;
  enabled: boolean;
  price_cents: number;
  currency: string;
  billing_interval: string;
  trial_days: number;
};

export type PlansAnalyticsPage = {
  generated_at: string;
  kpis: PlatformKpiCardModel[];
  subscribers_by_quarter: { label: string; segments: Record<string, number> }[];
  arr_segments: {
    plan_code: string;
    plan_label: string;
    amount_display: string;
    share_percent: number;
    tone: string;
  }[];
  arr_total_display: string;
  arr_chart_mode: "revenue" | "subscribers";
  arr_chart_caption: string;
};