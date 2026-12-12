export type MonitoringTab = { tab_key: string; label: string };

export type MonitoringIncidentBanner = {
  incident_id: string;
  reference: string;
  title: string;
  message: string;
  view_href: string;
};

export type MonitoringKpiCard = {
  key: string;
  label: string;
  value: string;
  trend_label?: string | null;
  trend_tone: string;
  icon_key: string;
};

export type MonitoringSeriesPoint = { label: string; value: number };
export type MonitoringDualSeriesPoint = { label: string; primary: number; secondary: number };

export type MonitoringChartBlock = {
  chart_key: string;
  title: string;
  subtitle?: string | null;
  series: MonitoringSeriesPoint[];
  dual_series: MonitoringDualSeriesPoint[];
  has_data: boolean;
};

export type MonitoringStorageGauge = {
  used_label: string;
  capacity_label: string;
  percent: number;
  has_data: boolean;
};

export type MonitoringServiceRow = {
  service_key: string;
  name: string;
  icon_key: string;
  region: string;
  instances_label: string;
  p95_label: string;
  uptime_label: string;
  status_label: string;
  status_tone: string;
};

export type MonitoringTenantPerformanceRow = {
  tenant_id: string;
  college_name: string;
  initials: string;
  avatar_tone: string;
  requests_24h_label: string;
  p95_label: string;
  error_rate_label: string;
  db_size_label: string;
  storage_percent: number | null;
  storage_tone: string;
  health_label: string;
  health_tone: string;
  region: string;
  plan_code: string;
};

export type MonitoringFilterOption = { value: string; label: string };

export type MonitoringOverviewPage = {
  page_title: string;
  page_subtitle: string;
  overall_status_label: string;
  overall_status_tone: string;
  refresh_seconds: number;
  time_range_label: string;
  grafana_url: string;
  incident_banner: MonitoringIncidentBanner | null;
  kpis: MonitoringKpiCard[];
  latency_chart: MonitoringChartBlock;
  resource_chart: MonitoringChartBlock;
  storage_gauge: MonitoringStorageGauge;
  services: MonitoringServiceRow[];
};

export type MonitoringTenantPerformancePage = {
  page_title: string;
  page_subtitle?: string;
  search_placeholder: string;
  region_options: MonitoringFilterOption[];
  plan_options: MonitoringFilterOption[];
  rows: MonitoringTenantPerformanceRow[];
};

export type MonitoringPage = {
  active_tab: string;
  tabs: MonitoringTab[];
  overview: MonitoringOverviewPage | null;
  tenant_performance: MonitoringTenantPerformancePage | null;
};