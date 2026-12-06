import type { PlatformActivityItem, PlatformAlert, ServiceHealthSummary } from "@/features/super-admin/types/platform-dashboard";
import type {
  DashboardAppliedFilters,
  DashboardFilterOptions,
} from "@/features/super-admin/types/dashboard-filters";

export type DashboardKpi = {
  key: string;
  label: string;
  display_value: string;
  raw_value?: number | null;
  icon_key: string;
  trend_label?: string | null;
  trend_direction?: "up" | "down" | "neutral" | null;
  trend_tone?: "positive" | "negative" | "muted" | null;
};

export type TenantGrowthSeriesPoint = {
  period: string;
  total_cumulative: number;
  active_cumulative: number;
  new_registered: number;
};

export type MrrSeriesPoint = {
  period: string;
  new_business_cents: number;
  expansion_cents: number;
};

export type AnnualRevenuePoint = {
  fy_label: string;
  recognised_cents: number;
  is_ytd: boolean;
};

export type TenantStatusSlice = {
  key: string;
  label: string;
  count: number;
  share_pct: number;
  color_key: string;
};

export type DashboardFunnelStage = {
  key: string;
  label: string;
  count: number;
  conversion_pct?: number | null;
};

export type ModuleAdoptionRow = {
  module_code: string;
  label: string;
  tenant_count: number;
  adoption_pct: number;
  bar_tone?: "primary" | "accent";
};

export type DashboardTenantRow = {
  tenant_id: string;
  name: string;
  code: string;
  plan_code?: string | null;
  plan_label?: string | null;
  plan_tone?: "professional" | "enterprise" | "starter" | "custom" | "default";
  status: string;
  status_label?: string;
  status_tone?: "active" | "trial" | "progress" | "warning" | "muted";
  subtitle?: string | null;
  avatar_initials?: string;
  occurred_at?: string | null;
};

export type DashboardRenewalRow = {
  contract_id: string;
  tenant_id?: string | null;
  tenant_name: string;
  tenant_code?: string | null;
  avatar_initials?: string;
  renews_at: string;
  value_display: string;
  status: string;
  status_label?: string;
  status_tone?: "due_soon" | "negotiation" | "proposal" | "upcoming" | "muted";
};

export type DashboardAttentionRow = {
  alert_id: string;
  tenant_id?: string | null;
  tenant_name?: string | null;
  title: string;
  detail: string;
  severity: string;
  status_label: string;
  status_tone?: "expiring" | "overdue" | "suspended" | "warning";
  avatar_initials?: string;
};

export type DashboardFailedJobRow = {
  job_id: string;
  job_reference?: string;
  tenant_id?: string | null;
  tenant_name?: string | null;
  summary: string;
  last_error?: string | null;
  updated_at: string;
  can_retry?: boolean;
};

export type DashboardHealthComponent = {
  key: string;
  label: string;
  status: string;
  status_label: string;
  status_tone?: "operational" | "degraded" | "unavailable" | "unknown";
  metric?: string | null;
  icon_key: string;
};

export type DashboardInvoiceRow = {
  invoice_id: string;
  tenant_id: string;
  tenant_name: string;
  plan_label?: string | null;
  plan_display?: string | null;
  billing_period?: string | null;
  subtitle?: string | null;
  avatar_initials?: string;
  total_display: string;
  status: string;
  status_label?: string;
  status_tone?: "paid" | "issued" | "overdue" | "muted";
  short_date?: string | null;
  issued_at?: string | null;
};

export type StudentCountByCollegeRow = {
  tenant_id: string;
  tenant_name: string;
  student_count: number;
};

export type RenewalTrendPoint = {
  period: string;
  renewed: number;
  churned: number;
};

export type SupportTicketTrendPoint = {
  period: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
};

export type DashboardIncidentRow = {
  incident_id: string;
  reference?: string;
  title: string;
  severity: string;
  severity_label?: string;
  status: string;
  status_label?: string;
  status_tone?: "high" | "monitoring" | "resolved" | "muted";
  icon_key?: "alert" | "network" | "check";
  detail: string;
  meta_line?: string;
  updated_at: string;
};

export type DashboardActivityRow = {
  id: string;
  headline: string;
  detail?: string | null;
  time_label: string;
  tone?: "blue" | "orange" | "red" | "green" | "muted";
  created_at: string;
};

export type DashboardAnnouncementRow = {
  id: string;
  title: string;
  subtitle: string;
  kind?: "maintenance" | "feature" | "reminder" | "general";
  icon_key?: "calendar" | "sparkles" | "megaphone";
  status: string;
  status_label?: string;
  status_tone?: "scheduled" | "published" | "draft" | "muted";
};

export type PlatformDashboardPage = {
  generated_at: string;
  institution_count: number;
  applied_filters: DashboardAppliedFilters;
  filter_options: DashboardFilterOptions;
  kpis: DashboardKpi[];
  tenant_growth_series: TenantGrowthSeriesPoint[];
  mrr_series: MrrSeriesPoint[];
  annual_revenue_series: AnnualRevenuePoint[];
  onboarding_funnel_window_days: number;
  plan_distribution: Record<string, number>;
  plan_distribution_total: number;
  onboarding_funnel: DashboardFunnelStage[];
  tenant_status_distribution: Record<string, number>;
  tenant_status_slices: TenantStatusSlice[];
  tenant_status_total: number;
  revenue_summary: Record<string, unknown>;
  module_adoption: ModuleAdoptionRow[];
  recently_onboarded: DashboardTenantRow[];
  upcoming_renewals: DashboardRenewalRow[];
  colleges_requiring_attention: DashboardAttentionRow[];
  failed_provisioning_jobs: DashboardFailedJobRow[];
  platform_health: ServiceHealthSummary;
  platform_health_components: DashboardHealthComponent[];
  open_incidents: DashboardIncidentRow[];
  recent_invoices: DashboardInvoiceRow[];
  recent_admin_activities: PlatformActivityItem[];
  admin_activity_timeline: DashboardActivityRow[];
  critical_alerts: PlatformAlert[];
  announcements: DashboardAnnouncementRow[];
  students_by_college: StudentCountByCollegeRow[];
  subscription_renewal_trends: RenewalTrendPoint[];
  support_ticket_trends: SupportTicketTrendPoint[];
};