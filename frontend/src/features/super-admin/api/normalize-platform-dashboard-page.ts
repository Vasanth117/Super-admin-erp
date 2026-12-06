import type { ServiceHealthSummary } from "@/features/super-admin/types/platform-dashboard";
import { defaultDashboardFilters } from "@/features/super-admin/types/dashboard-filters";
import type {
  DashboardActivityRow,
  DashboardAnnouncementRow,
  DashboardIncidentRow,
  DashboardInvoiceRow,
  PlatformDashboardPage,
} from "@/features/super-admin/types/platform-dashboard-page";

const emptyHealth: ServiceHealthSummary = {
  overall: "unknown",
  components: [],
};

function fallbackIncidentRow(row: DashboardIncidentRow): DashboardIncidentRow {
  const severity = row.severity?.toLowerCase() ?? "medium";
  const status = row.status?.toLowerCase() ?? "open";
  const icon_key =
    row.icon_key ??
    (status === "resolved" || status === "closed"
      ? "check"
      : status === "monitoring"
        ? "network"
        : severity === "high" || severity === "critical"
          ? "alert"
          : "network");
  const status_tone =
    row.status_tone ??
    (status === "resolved" || status === "closed"
      ? "resolved"
      : status === "monitoring"
        ? "monitoring"
        : severity === "high" || severity === "critical"
          ? "high"
          : "muted");
  const reference =
    row.reference ?? `INC-${row.incident_id.replace(/-/g, "").slice(-4).toUpperCase()}`;
  const severity_label =
    row.severity_label ?? row.severity.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const status_label =
    row.status_label ?? row.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    ...row,
    reference,
    severity_label,
    status_label: row.status_label ?? status_label,
    status_tone,
    icon_key,
    meta_line: row.meta_line ?? `${severity_label} · ${status_label}`,
  };
}

function fallbackInvoiceRow(row: DashboardInvoiceRow): DashboardInvoiceRow {
  const status = row.status?.toLowerCase() ?? "";
  const status_tone =
    row.status_tone ??
    (status === "paid" ? "paid" : status === "issued" || status === "sent" ? "issued" : "muted");
  const status_label =
    row.status_label ?? row.status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const plan = row.plan_display ?? row.plan_label ?? "Plan";
  return {
    ...row,
    subtitle: row.subtitle ?? `${plan} · ${row.total_display}`,
    status_label,
    status_tone,
    avatar_initials: row.avatar_initials ?? row.tenant_name.slice(0, 2).toUpperCase(),
  };
}

function fallbackAnnouncementRow(raw: Partial<DashboardAnnouncementRow> & { id?: string }): DashboardAnnouncementRow {
  const kind = raw.kind ?? "general";
  const icon_key =
    raw.icon_key ??
    (kind === "maintenance" ? "calendar" : kind === "feature" ? "sparkles" : "megaphone");
  const status = raw.status?.toLowerCase() ?? "draft";
  const status_tone =
    raw.status_tone ??
    (status === "scheduled" ? "scheduled" : status === "published" ? "published" : status === "draft" ? "draft" : "muted");
  const status_label =
    raw.status_label ?? raw.status?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Draft";
  return {
    id: raw.id ?? "",
    title: raw.title ?? "Announcement",
    subtitle: raw.subtitle ?? "",
    kind,
    icon_key,
    status: raw.status ?? "draft",
    status_label,
    status_tone,
  };
}

function fallbackActivityTimeline(
  timeline: DashboardActivityRow[] | undefined,
  legacy: PlatformDashboardPage["recent_admin_activities"],
): DashboardActivityRow[] {
  if (timeline && timeline.length > 0) return timeline;
  return (legacy ?? []).slice(0, 4).map((act) => ({
    id: act.id,
    headline: act.action,
    detail: act.resource_type ? `${act.resource_type}${act.resource_id ? ` · ${act.resource_id}` : ""}` : null,
    time_label: new Date(act.created_at).toLocaleString(),
    tone: "blue",
    created_at: act.created_at,
  }));
}

/** Backfill lists when API is older or partial (avoids runtime .length on undefined). */
export function normalizePlatformDashboardPage(
  raw: Partial<PlatformDashboardPage> | null | undefined,
): PlatformDashboardPage {
  return {
    generated_at: raw?.generated_at ?? new Date().toISOString(),
    institution_count: raw?.institution_count ?? 0,
    applied_filters: raw?.applied_filters ?? { ...defaultDashboardFilters },
    filter_options: raw?.filter_options ?? {
      period_months: [3, 6, 12],
      growth_years: [new Date().getFullYear()],
      plans: [],
      tenant_statuses: [],
      regions: [],
      institution_types: [],
    },
    kpis: (raw?.kpis ?? []).map((kpi) => ({
      ...kpi,
      icon_key: kpi.icon_key ?? kpi.key,
    })),
    tenant_growth_series: Array.isArray(raw?.tenant_growth_series)
      ? raw.tenant_growth_series
      : [],
    mrr_series: Array.isArray(raw?.mrr_series) ? raw.mrr_series : [],
    annual_revenue_series: Array.isArray(raw?.annual_revenue_series)
      ? raw.annual_revenue_series
      : [],
    onboarding_funnel_window_days: raw?.onboarding_funnel_window_days ?? 90,
    plan_distribution: raw?.plan_distribution ?? {},
    plan_distribution_total: raw?.plan_distribution_total ?? 0,
    onboarding_funnel: raw?.onboarding_funnel ?? [],
    tenant_status_distribution: raw?.tenant_status_distribution ?? {},
    tenant_status_slices: Array.isArray(raw?.tenant_status_slices)
      ? raw.tenant_status_slices
      : [],
    tenant_status_total: raw?.tenant_status_total ?? raw?.institution_count ?? 0,
    revenue_summary: raw?.revenue_summary ?? {},
    module_adoption: Array.isArray(raw?.module_adoption) ? raw.module_adoption : [],
    recently_onboarded: Array.isArray(raw?.recently_onboarded) ? raw.recently_onboarded : [],
    upcoming_renewals: Array.isArray(raw?.upcoming_renewals) ? raw.upcoming_renewals : [],
    colleges_requiring_attention: raw?.colleges_requiring_attention ?? [],
    failed_provisioning_jobs: raw?.failed_provisioning_jobs ?? [],
    platform_health: raw?.platform_health ?? emptyHealth,
    platform_health_components: Array.isArray(raw?.platform_health_components)
      ? raw.platform_health_components
      : [],
    open_incidents: (raw?.open_incidents ?? []).map((row) => fallbackIncidentRow(row)),
    recent_invoices: (raw?.recent_invoices ?? []).map((row) => fallbackInvoiceRow(row)),
    recent_admin_activities: raw?.recent_admin_activities ?? [],
    admin_activity_timeline: fallbackActivityTimeline(
      raw?.admin_activity_timeline,
      raw?.recent_admin_activities ?? [],
    ),
    critical_alerts: raw?.critical_alerts ?? [],
    announcements: (raw?.announcements ?? []).map((row) =>
      fallbackAnnouncementRow(row as DashboardAnnouncementRow),
    ),
    students_by_college: Array.isArray(raw?.students_by_college) ? raw.students_by_college : [],
    subscription_renewal_trends: Array.isArray(raw?.subscription_renewal_trends)
      ? raw.subscription_renewal_trends
      : [],
    support_ticket_trends: Array.isArray(raw?.support_ticket_trends)
      ? raw.support_ticket_trends
      : [],
  };
}