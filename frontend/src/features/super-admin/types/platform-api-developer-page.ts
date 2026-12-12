export type ApiDeveloperTabCount = {
  tab_key: string;
  label: string;
  count: number;
};

export type ApiKeyRow = {
  key_id: string;
  name: string;
  key_display: string;
  scope_label: string;
  tenant_label: string;
  tenant_initials: string;
  tenant_avatar_tone: string;
  last_used_label: string;
  expires_label: string;
  expires_tone: string;
  can_revoke: boolean;
};

export type UsageSeriesPoint = {
  day_label: string;
  success: number;
  errors: number;
};

export type TopEndpointRow = {
  method: string;
  path: string;
  volume_label: string;
  volume_ratio: number;
};

export type WebhookRow = {
  webhook_id: string;
  endpoint_url: string;
  events_label: string;
  success_rate: number;
  success_label: string;
  status_label: string;
  status_tone: string;
};

export type RequestLogRow = {
  log_id: string;
  timestamp_label: string;
  method: string;
  path: string;
  status_code: number;
  duration_label: string;
  status_tone: string;
};

export type ApiDeveloperPage = {
  page_title: string;
  page_subtitle: string;
  docs_url: string;
  active_tab: string;
  tabs: ApiDeveloperTabCount[];
  api_keys: ApiKeyRow[];
  usage_series: UsageSeriesPoint[];
  top_endpoints: TopEndpointRow[];
  webhooks: WebhookRow[];
  delivery_log_title: string;
  delivery_lines: { line: string }[];
  request_logs: RequestLogRow[];
  webhook_event_options: string[];
  can_manage: boolean;
};

export type ApiKeyCreateForm = {
  scope_options: string[];
  tenant_options: { value: string; label: string }[];
};

export type ApiKeyCreateRequest = {
  name: string;
  scopes: string[];
  tenant_id?: string;
  expires_in_days?: number;
};

export type ApiKeyCreateResult = {
  key_id: string;
  name: string;
  full_key: string;
  key_display: string;
  scope_label: string;
  tenant_label: string;
  expires_label: string;
};