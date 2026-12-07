export type TenantAuditSummaryMetric = {
  key: string;
  label: string;
  display_value: string;
};

export type TenantAuditQueryRow = {
  query_id: string;
  source: string;
  ticket_number: string;
  title: string;
  category: string | null;
  module_key: string | null;
  requester_name: string;
  requester_audience: string | null;
  assignee_name: string | null;
  status_label: string;
  status_tone: string;
  priority_label: string;
  created_at_display: string;
  updated_at_display: string;
};

export type TenantAuditLogRow = {
  entry_id: string;
  timestamp_display: string;
  actor_name: string;
  actor_role: string | null;
  actor_email: string | null;
  action_label: string;
  action_tone: string;
  resource_type: string;
  resource_id: string | null;
  outcome: string;
  change_summary: string;
  ip_address: string | null;
};

export type TenantAuditPage = {
  generated_at: string;
  summary: TenantAuditSummaryMetric[];
  college_queries: TenantAuditQueryRow[];
  platform_queries: TenantAuditQueryRow[];
  audit_log: TenantAuditLogRow[];
};

export type TenantAuditDetailField = {
  key: string;
  label: string;
  value: string;
};

export type TenantAuditQueryDetail = {
  query_id: string;
  source: string;
  headline: string;
  status_label: string;
  status_tone: string;
  fields: TenantAuditDetailField[];
  description: string;
  recent_comments: string[];
};

export type TenantAuditLogDetail = {
  entry_id: string;
  headline: string;
  status_label: string;
  fields: TenantAuditDetailField[];
  metadata_json: string | null;
};