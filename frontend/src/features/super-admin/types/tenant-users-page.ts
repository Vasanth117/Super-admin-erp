export type TenantUsersSegment =
  | "all"
  | "students"
  | "faculty"
  | "staff"
  | "employees"
  | "admins"
  | "parents";

export type TenantUsersSummaryMetric = {
  key: string;
  label: string;
  display_value: string;
};

export type TenantUsersGroupRow = {
  key: string;
  label: string;
  description: string;
  count: number;
  display_count: string;
  segment: TenantUsersSegment;
};

export type TenantUsersSummary = {
  metrics: TenantUsersSummaryMetric[];
  groups: TenantUsersGroupRow[];
  total_users: number;
  active_users: number;
};

export type TenantUsersRow = {
  user_id: string;
  full_name: string;
  email: string;
  identifier_label: string;
  role_label: string;
  role_tone: string;
  group_label: string;
  department_or_programme: string | null;
  status_label: string;
  status_tone: string;
  last_login_label: string;
  avatar_initials: string;
};

export type TenantUsersPage = {
  generated_at: string;
  segment: TenantUsersSegment;
  search: string | null;
  summary: TenantUsersSummary;
  rows: TenantUsersRow[];
  total: number;
  limit: number;
  offset: number;
};

export type TenantUsersPageFilters = {
  limit?: number;
  offset?: number;
  segment?: TenantUsersSegment;
  search?: string;
  summary_only?: boolean;
};