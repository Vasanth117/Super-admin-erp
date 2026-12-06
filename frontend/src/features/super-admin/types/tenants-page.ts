export type TenantsPageFilters = {
  search?: string | null;
  status_tab?: string;
  plan_code?: string | null;
  status?: string | null;
  state?: string | null;
  institution_type?: string | null;
  renewal_window?: string | null;
  limit?: number;
  offset?: number;
};

export type TenantsPageKpi = {
  key: string;
  label: string;
  display_value: string;
  raw_value: number;
  icon_key: string;
  trend_label?: string | null;
  trend_direction?: "up" | "down" | "neutral" | null;
  trend_tone?: "positive" | "negative" | "muted" | null;
};

export type TenantsPageTab = {
  key: string;
  label: string;
  count: number;
};

export type TenantListRow = {
  tenant_id: string;
  name: string;
  code: string;
  subtitle: string;
  avatar_initials: string;
  city?: string | null;
  plan_code?: string | null;
  plan_label?: string | null;
  plan_tone: string;
  student_count: number;
  staff_count: number;
  status: string;
  status_label: string;
  status_tone: string;
  storage_percent?: number | null;
  storage_tone?: "normal" | "warning";
  renewal_display?: string | null;
  renewal_at?: string | null;
  primary_domain?: string | null;
};

export type TenantsPage = {
  generated_at: string;
  total_tenants: number;
  kpis: TenantsPageKpi[];
  tabs: TenantsPageTab[];
  applied_filters: TenantsPageFilters;
  filter_options: {
    plans: string[];
    statuses: string[];
    states: string[];
    institution_types: string[];
    renewal_windows: string[];
  };
  rows: TenantListRow[];
  total: number;
  limit: number;
  offset: number;
};