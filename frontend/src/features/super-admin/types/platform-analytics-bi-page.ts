import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type AnalyticsFiscalYearOption = { value: string; label: string };

export type AnalyticsArrQuarterBar = {
  label: string;
  new_crore: number;
  expansion_crore: number;
};

export type AnalyticsFunnelStep = {
  key: string;
  label: string;
  count: number;
  conversion_label: string | null;
};

export type AnalyticsStateRevenueRow = {
  state: string;
  amount_label: string;
  share_percent: number;
};

export type AnalyticsCohortPoint = { month_label: string; value_percent: number };

export type AnalyticsCohortSeries = {
  label: string;
  tone: string;
  points: AnalyticsCohortPoint[];
};

export type AnalyticsBiPage = {
  page_title: string;
  page_subtitle: string;
  active_fiscal_year: string;
  fiscal_year_options: AnalyticsFiscalYearOption[];
  can_export: boolean;
  can_new_report: boolean;
  kpi_cards: PlatformKpiCardModel[];
  arr_chart_title: string;
  arr_legend: string[];
  arr_by_quarter: AnalyticsArrQuarterBar[];
  arr_y_max_crore: number;
  funnel_title: string;
  funnel_steps: AnalyticsFunnelStep[];
  revenue_by_state_title: string;
  revenue_by_state: AnalyticsStateRevenueRow[];
  cohort_title: string;
  cohort_subtitle: string;
  cohort_x_labels: string[];
  cohort_series: AnalyticsCohortSeries[];
};