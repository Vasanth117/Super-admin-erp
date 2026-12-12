export type AuditFilterOption = { value: string; label: string };

export type AuditPageActiveFilters = {
  q: string;
  date_range: string;
  actor_id: string | null;
  action: string | null;
  college_id: string | null;
};

export type AuditPageFilters = {
  date_ranges: AuditFilterOption[];
  actors: AuditFilterOption[];
  actions: AuditFilterOption[];
  colleges: AuditFilterOption[];
};

export type AuditEventRow = {
  event_id: string;
  source: string;
  actor_id: string | null;
  time_label: string;
  actor_initials: string;
  actor_tone: string;
  actor_name: string;
  actor_role: string;
  action_label: string;
  resource_label: string;
};

export type AuditPage = {
  page_title: string;
  page_subtitle: string;
  retention_years: number;
  can_export: boolean;
  filters: AuditPageFilters;
  active_filters: AuditPageActiveFilters;
  rows: AuditEventRow[];
  total_events: number;
  offset: number;
  limit: number;
  selected_event_id: string | null;
};

export type AuditEventDetail = {
  event_id: string;
  action_label: string;
  headline: string;
  fields: { key: string; label: string; value: string }[];
  metadata_json: string;
};