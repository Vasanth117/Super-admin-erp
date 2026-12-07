export type TenantBillingSummaryMetric = {
  key: string;
  label: string;
  display_value: string;
};

export type TenantBillingSummary = {
  metrics: TenantBillingSummaryMetric[];
  payment_status_label: string;
  payment_status_tone: string;
};

export type TenantBillingChannelRow = {
  channel_id: string;
  category: string;
  name: string;
  provider_label: string;
  environment: string | null;
  status_label: string;
  status_tone: string;
  last_activity_label: string | null;
  detail_line: string | null;
};

export type TenantBillingActivityRow = {
  activity_id: string;
  activity_type: string;
  title: string;
  subtitle: string | null;
  amount_display: string;
  method_label: string;
  provider_label: string;
  status_label: string;
  status_tone: string;
  occurred_at: string;
  occurred_at_display: string;
};

export type TenantBillingDetailField = {
  key: string;
  label: string;
  value: string;
};

export type TenantBillingActivityDetail = {
  activity_id: string;
  activity_type: string;
  headline: string;
  status_label: string;
  status_tone: string;
  amount_display: string;
  occurred_at_display: string;
  fields: TenantBillingDetailField[];
  timeline: TenantBillingDetailField[];
};

export type TenantBillingPage = {
  generated_at: string;
  summary: TenantBillingSummary;
  channels: TenantBillingChannelRow[];
  activities: TenantBillingActivityRow[];
};